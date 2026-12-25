import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  collection,
  doc,
  setDoc,
  onSnapshot,
  writeBatch,
  query,
  orderBy,
  limit,
} from 'firebase/firestore'
import { createUserWithEmailAndPassword, updateProfile, signOut } from 'firebase/auth'
import { db, getSecondaryAuth } from '../lib/firebase'
import { seniors as seedSeniors, doctors as seedDoctors, patients as seedPatients } from '../data/mock'
import { hashPin, verifyPinHash } from '../lib/crypto'

// Default SHA-256 hash of "1234" with salt "carelune_pin_v1_" so seed doctors work immediately
const DEFAULT_PIN_1234_HASH = '1fd7e26646750bd2443a6d85a9881757c91097ef2c308088605874c04352f295'

const makeTask = (id, title, items, params = '', doctor = 'Dr. Rahul Menon') => ({
  id,
  title,
  params,
  doctor,
  status: 'Not Started',
  freq: 'Daily',
  open: false,
  preNote: { text: '', voiceUrl: '', storageMode: '', updatedAt: null },
  postNote: { text: '', voiceUrl: '', storageMode: '', updatedAt: null },
  items: items.map(t => ({ t, done: false })),
})

export const seedCarePlans = [
  {
    id: 'PLAN-1001',
    patientId: 'CL-1001',
    patient: 'John Mathew',
    name: 'Post-Surgical Recovery',
    doctor: 'Dr. Rahul Menon',
    senior: 'Dr. Sarah Wilson',
    updatedAt: '2026-12-14T06:00:00Z',
    tasks: [
      makeTask(
        'TSK-1',
        'Morning Health Assessment',
        [
          'Measure blood pressure',
          'Check body temperature',
          'Measure oxygen saturation',
          'Record blood glucose',
          'Record patient condition',
        ],
        'Check BP & SpO2 before & after'
      ),
      makeTask(
        'TSK-2',
        'Medication Management',
        [
          'Verify medication schedule',
          'Administer prescribed medication',
          'Record medication administration',
          'Check for adverse reactions',
        ],
        'Verify morning dosage (Amlodipine 5mg, Metformin 500mg)'
      ),
      makeTask(
        'TSK-3',
        'Physiotherapy',
        [
          'Assisted limb movement',
          'Walking exercise',
          'Range-of-motion assessment',
          'Record patient response',
        ],
        'Rehab — 10 leg flexions'
      ),
    ],
  },
  {
    id: 'PLAN-1002',
    patientId: 'CL-1002',
    patient: 'Mary Thomas',
    name: 'Chronic Care Stabilization',
    doctor: 'Dr. Anjali Nair',
    senior: 'Dr. Michael Thomas',
    updatedAt: '2026-12-14T06:00:00Z',
    tasks: [
      makeTask(
        'TSK-4',
        'Daily Vitals & Medication Review',
        ['Record fasting glucose', 'Review blood pressure log', 'Confirm evening prescription'],
        'Target BP < 135/85 mmHg',
        'Dr. Anjali Nair'
      ),
    ],
  },
]

const enrichSeedPatients = seedPatients.map(p => ({
  ...p,
  diagnosis: p.diagnosis || 'Hip replacement recovery',
  conditions: p.conditions || 'Hypertension, Type 2 diabetes',
  allergies: p.allergies || 'Penicillin',
  medications: p.medications || 'Amlodipine 5mg, Metformin 500mg',
  notes: p.notes || 'Vitals stable, wound healing well.',
  documents: p.documents || [
    { name: 'Discharge summary.pdf', uploadedAt: 'Nov 28, 2026', url: '' },
    { name: 'Lab results – Nov 2026.pdf', uploadedAt: 'Nov 30, 2026', url: '' },
    { name: 'Physiotherapy plan.pdf', uploadedAt: 'Dec 2, 2026', url: '' },
  ],
}))

const enrichSeedDoctors = seedDoctors.map(d => ({
  ...d,
  email: `${d.name.replace('Dr. ', '').toLowerCase().replace(/\s+/g, '.')}@carelune.com`,
  pinSet: true,
}))

const enrichSeedSeniors = seedSeniors.map(s => ({
  ...s,
  email: `${s.name.replace('Dr. ', '').toLowerCase().replace(/\s+/g, '.')}@carelune.com`,
}))

let unsubscribers = []
let seededCollections = new Set()

function fsWrite(colName, docId, payload) {
  try {
    setDoc(doc(db, colName, docId), payload, { merge: true }).catch(() => {})
  } catch {
    // non-blocking Firestore persistence
  }
}

export const useCareStore = create(
  persist(
    (set, get) => ({
      seniors: enrichSeedSeniors,
      doctors: enrichSeedDoctors,
      patients: enrichSeedPatients,
      carePlans: seedCarePlans,
      assessments: [],
      doctorPinHashes: {}, // { [doctorId_or_name]: sha256Hex }
      staffPinSession: null, // { patientId, doctorName, expiresAt, token }
      auditLogs: [
        {
          id: 'AUD-1001',
          action: 'SYSTEM_INIT',
          actor: 'Dr. Sarah Wilson',
          role: 'admin',
          target: 'Carelune Production Store',
          details: 'Initialized RBAC collections and clinical care plans',
          timestamp: '2026-12-14T06:00:00Z',
        },
      ],
      firestoreConnected: false,
      firestoreSyncing: false,

      initRealtimeSync: () => {
        if (unsubscribers.length > 0) return
        set({ firestoreSyncing: true })

        // Precompute default 1234 hash once so PIN verification works out of the box
        hashPin('1234').then(h => {
          const currentHashes = get().doctorPinHashes || {}
          if (!currentHashes.__default1234) {
            const next = { ...currentHashes, __default1234: h }
            get().doctors.forEach(d => {
              if (!next[d.id]) next[d.id] = h
              if (!next[d.name]) next[d.name] = h
            })
            set({ doctorPinHashes: next })
          }
        })

        const watchCollection = (colName, stateKey, seedItems) => {
          try {
            const unsub = onSnapshot(
              collection(db, colName),
              snap => {
                set({ firestoreConnected: true, firestoreSyncing: false })
                if (snap.empty && !seededCollections.has(colName) && seedItems?.length) {
                  seededCollections.add(colName)
                  const batch = writeBatch(db)
                  seedItems.forEach(item => {
                    batch.set(doc(db, colName, item.id), item, { merge: true })
                  })
                  batch.commit().catch(() => {})
                } else if (!snap.empty) {
                  const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }))
                  set({ [stateKey]: docs })
                }
              },
              () => {
                set({ firestoreConnected: false, firestoreSyncing: false })
              }
            )
            unsubscribers.push(unsub)
          } catch {
            set({ firestoreConnected: false, firestoreSyncing: false })
          }
        }

        watchCollection('seniors', 'seniors', get().seniors)
        watchCollection('doctors', 'doctors', get().doctors)
        watchCollection('patients', 'patients', get().patients)
        watchCollection('carePlans', 'carePlans', get().carePlans)
        watchCollection('assessments', 'assessments', [])

        try {
          const qLogs = query(collection(db, 'auditLogs'), orderBy('timestamp', 'desc'), limit(50))
          const unsubLogs = onSnapshot(
            qLogs,
            snap => {
              if (!snap.empty) {
                set({ auditLogs: snap.docs.map(d => ({ id: d.id, ...d.data() })) })
              }
            },
            () => {}
          )
          unsubscribers.push(unsubLogs)
        } catch {}
      },

      stopRealtimeSync: () => {
        unsubscribers.forEach(fn => {
          try { fn() } catch {}
        })
        unsubscribers = []
      },

      logAudit: ({ action, actor = 'System', role = 'system', target = '', details = '' }) => {
        const entry = {
          id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          action,
          actor,
          role,
          target,
          details,
          timestamp: new Date().toISOString(),
        }
        set(s => ({ auditLogs: [entry, ...s.auditLogs].slice(0, 100) }))
        fsWrite('auditLogs', entry.id, entry)
        return entry
      },

      // --- Phase 2: Assignments & Patient CRUD ---
      assignDoctorToSenior: (doctorId, seniorName, actor) => {
        const docObj = get().doctors.find(d => d.id === doctorId)
        if (!docObj) return
        const updated = { ...docObj, senior: seniorName }
        set(s => ({ doctors: s.doctors.map(d => (d.id === doctorId ? updated : d)) }))
        fsWrite('doctors', doctorId, updated)
        get().logAudit({
          action: 'ASSIGN_DOCTOR_TO_SENIOR',
          actor: actor?.name || 'Super Admin',
          role: actor?.role || 'admin',
          target: `${docObj.name} -> ${seniorName}`,
          details: `Assigned operational doctor ${docObj.name} (${doctorId}) under ${seniorName}`,
        })
      },

      assignPatientToSenior: (patientId, seniorName, actor) => {
        const patObj = get().patients.find(p => p.id === patientId)
        if (!patObj) return
        const updated = { ...patObj, senior: seniorName }
        set(s => ({ patients: s.patients.map(p => (p.id === patientId ? updated : p)) }))
        fsWrite('patients', patientId, updated)
        get().logAudit({
          action: 'ASSIGN_PATIENT_TO_SENIOR',
          actor: actor?.name || 'Super Admin',
          role: actor?.role || 'admin',
          target: `${patObj.name} -> ${seniorName}`,
          details: `Assigned patient ${patObj.name} (${patientId}) to senior ${seniorName}`,
        })
      },

      assignPatientToDoctor: (patientId, doctorName, actor) => {
        const patObj = get().patients.find(p => p.id === patientId)
        if (!patObj) return
        const updated = { ...patObj, doctor: doctorName }
        set(s => ({ patients: s.patients.map(p => (p.id === patientId ? updated : p)) }))
        fsWrite('patients', patientId, updated)
        get().logAudit({
          action: 'ASSIGN_PATIENT_TO_DOCTOR',
          actor: actor?.name || 'Senior',
          role: actor?.role || 'senior',
          target: `${patObj.name} -> ${doctorName}`,
          details: `Assigned patient ${patObj.name} (${patientId}) to operational doctor ${doctorName}`,
        })
      },

      addPatient: ({ name, age = 70, senior = 'Dr. Sarah Wilson', doctor = 'Unassigned', diagnosis = 'General home care' }, actor) => {
        const nextNum = 1001 + get().patients.length
        const newPat = {
          id: `CL-${nextNum}`,
          name: name.trim(),
          age: Number(age) || 70,
          senior,
          doctor,
          status: 'Active',
          last: 'Today',
          diagnosis,
          conditions: 'Under initial evaluation',
          allergies: 'None reported',
          medications: 'Standard care protocol',
          notes: 'Newly onboarded patient.',
          documents: [],
        }
        set(s => ({ patients: [newPat, ...s.patients] }))
        fsWrite('patients', newPat.id, newPat)
        get().logAudit({
          action: 'REGISTER_PATIENT',
          actor: actor?.name || 'Admin',
          role: actor?.role || 'admin',
          target: `${newPat.name} (${newPat.id})`,
          details: `Registered new patient assigned to ${doctor} / ${senior}`,
        })
        return newPat
      },

      updatePatient: (patientId, patch, actor) => {
        const patObj = get().patients.find(p => p.id === patientId)
        if (!patObj) return
        const updated = { ...patObj, ...patch }
        set(s => ({ patients: s.patients.map(p => (p.id === patientId ? updated : p)) }))
        fsWrite('patients', patientId, updated)
        get().logAudit({
          action: 'UPDATE_PATIENT_RECORD',
          actor: actor?.name || patObj.doctor,
          role: actor?.role || 'doctor',
          target: `${patObj.name} (${patientId})`,
          details: `Updated clinical fields: ${Object.keys(patch).join(', ')}`,
        })
      },

      // --- Phase 3: Care Plans, Parameters & Pre/Post Notes ---
      createCarePlan: ({ patientName, planName = 'New Care Plan' }, actor) => {
        const pat = get().patients.find(p => p.name === patientName) || get().patients[0]
        const newPlan = {
          id: `PLAN-${Date.now()}`,
          patientId: pat?.id || 'CL-1001',
          patient: pat?.name || patientName,
          name: planName,
          doctor: pat?.doctor || 'Dr. Rahul Menon',
          senior: pat?.senior || 'Dr. Sarah Wilson',
          updatedAt: new Date().toISOString(),
          tasks: [],
        }
        set(s => ({ carePlans: [...s.carePlans, newPlan] }))
        fsWrite('carePlans', newPlan.id, newPlan)
        get().logAudit({
          action: 'CREATE_CARE_PLAN',
          actor: actor?.name || 'Doctor',
          role: actor?.role || 'doctor',
          target: `${newPlan.name} (${newPlan.patient})`,
          details: `Created structured care plan for ${newPlan.patient}`,
        })
        return newPlan
      },

      updateCarePlan: (planId, updaterFn, persistToCloud = false, actor = null) => {
        let updatedPlan = null
        set(s => ({
          carePlans: s.carePlans.map(p => {
            if (p.id !== planId) return p
            updatedPlan = { ...updaterFn(p), updatedAt: new Date().toISOString() }
            return updatedPlan
          }),
        }))
        if (updatedPlan && persistToCloud) {
          fsWrite('carePlans', planId, updatedPlan)
          if (actor) {
            get().logAudit({
              action: 'SAVE_CARE_PLAN',
              actor: actor.name,
              role: actor.role,
              target: `${updatedPlan.name} (${updatedPlan.patient})`,
              details: `Saved ${updatedPlan.tasks?.length || 0} tasks & pre/post-session notes`,
            })
          }
        }
        return updatedPlan
      },

      saveAssessment: ({ patientId, patientName, formId, formTitle, values }, actor) => {
        const entry = {
          id: `ASM-${patientId}-${formId}`,
          patientId,
          patientName,
          formId,
          formTitle,
          values,
          updatedBy: actor?.name || 'Clinician',
          updatedAt: new Date().toISOString(),
        }
        set(s => ({
          assessments: [entry, ...s.assessments.filter(a => a.id !== entry.id)],
        }))
        fsWrite('assessments', entry.id, entry)
        get().logAudit({
          action: 'SAVE_CLINICAL_ASSESSMENT',
          actor: actor?.name || 'Clinician',
          role: actor?.role || 'doctor',
          target: `${formTitle} (${patientName})`,
          details: `Saved/updated ${formTitle} for ${patientName} (${patientId})`,
        })
        return entry
      },

      // --- Phase 4: Hashed PIN Verification & User Onboarding ---
      setDoctorPin: async (doctorIdOrName, rawPin, actor) => {
        const h = await hashPin(rawPin)
        const docObj = get().doctors.find(d => d.id === doctorIdOrName || d.name === doctorIdOrName)
        set(s => ({
          doctorPinHashes: {
            ...s.doctorPinHashes,
            [doctorIdOrName]: h,
            ...(docObj ? { [docObj.id]: h, [docObj.name]: h } : {}),
          },
          doctors: s.doctors.map(d =>
            d.id === doctorIdOrName || d.name === doctorIdOrName ? { ...d, pinHash: h, pinSet: true } : d
          ),
        }))
        if (docObj) {
          fsWrite('doctors', docObj.id, { ...docObj, pinHash: h, pinSet: true })
        }
        get().logAudit({
          action: 'UPDATE_DOCTOR_PIN',
          actor: actor?.name || 'Admin',
          role: actor?.role || 'admin',
          target: docObj?.name || doctorIdOrName,
          details: 'Updated salted SHA-256 operational staff PIN hash',
        })
      },

      verifyStaffPinForPatient: async ({ doctorName, patientId, rawPin }) => {
        const pat = get().patients.find(p => p.id === patientId)
        const docObj = get().doctors.find(d => d.name === doctorName)
        if (!pat || pat.doctor !== doctorName) {
          get().logAudit({
            action: 'PIN_ACCESS_DENIED',
            actor: doctorName,
            role: 'doctor',
            target: `Patient ${patientId}`,
            details: 'Doctor is not assigned to this patient',
          })
          return { ok: false, error: 'Operational doctor is not assigned to this patient.' }
        }

        const hashes = get().doctorPinHashes || {}
        const expectedHash =
          docObj?.pinHash ||
          hashes[docObj?.id] ||
          hashes[doctorName] ||
          hashes.__default1234 ||
          (await hashPin('1234'))

        const valid = await verifyPinHash(rawPin, expectedHash)
        if (!valid) {
          get().logAudit({
            action: 'PIN_ACCESS_FAILED',
            actor: doctorName,
            role: 'doctor',
            target: `${pat.name} (${patientId})`,
            details: 'Invalid operational staff PIN entered from patient session',
          })
          return { ok: false, error: 'Invalid staff PIN. (Default staff PIN: 1234)' }
        }

        const session = {
          patientId,
          patientName: pat.name,
          doctorName,
          doctorId: docObj?.id || 'DR-201',
          token: `scoped_${Date.now().toString(36)}`,
          expiresAt: Date.now() + 20 * 60 * 1000, // 20-minute scoped session
        }
        set({ staffPinSession: session })
        get().logAudit({
          action: 'PIN_ACCESS_GRANTED',
          actor: doctorName,
          role: 'doctor',
          target: `${pat.name} (${patientId})`,
          details: 'Granted 20-min scoped operational staff session from patient device',
        })
        return { ok: true, session }
      },

      lockStaffPinSession: () => {
        const cur = get().staffPinSession
        if (cur) {
          get().logAudit({
            action: 'PIN_SESSION_LOCKED',
            actor: cur.doctorName,
            role: 'doctor',
            target: `${cur.patientName} (${cur.patientId})`,
            details: 'Operational doctor locked scoped staff session',
          })
        }
        set({ staffPinSession: null })
      },

      onboardStaffOrUser: async ({ name, email, password, role, specialty = 'General Care', senior = 'Dr. Sarah Wilson', pin = '1234' }, actor) => {
        const cleanEmail = email.trim().toLowerCase()
        const cleanName = name.trim()
        const pinHash = role === 'doctor' ? await hashPin(pin || '1234') : null

        // Provision in Firebase Auth using secondary app so Super Admin remains logged in
        let uid = `usr_${Date.now()}`
        try {
          const secAuth = getSecondaryAuth()
          const cred = await createUserWithEmailAndPassword(secAuth, cleanEmail, password)
          await updateProfile(cred.user, { displayName: cleanName })
          uid = cred.user.uid
          await signOut(secAuth)
        } catch {
          // If already exists or offline, still create directory + Firestore user record
        }

        let staffId = null
        let patientId = null

        if (role === 'senior') {
          staffId = `SN-${101 + get().seniors.length}`
          const newSenior = { id: staffId, uid, name: cleanName, email: cleanEmail, specialty, status: 'Active' }
          set(s => ({ seniors: [...s.seniors, newSenior] }))
          fsWrite('seniors', staffId, newSenior)
        } else if (role === 'doctor') {
          staffId = `DR-${201 + get().doctors.length}`
          const newDoc = {
            id: staffId,
            uid,
            name: cleanName,
            email: cleanEmail,
            senior,
            specialty,
            status: 'Available',
            pinHash,
            pinSet: true,
          }
          set(s => ({
            doctors: [...s.doctors, newDoc],
            doctorPinHashes: { ...s.doctorPinHashes, [staffId]: pinHash, [cleanName]: pinHash },
          }))
          fsWrite('doctors', staffId, newDoc)
        } else if (role === 'patient') {
          const createdPat = get().addPatient({ name: cleanName, senior, doctor: 'Dr. Rahul Menon' }, actor)
          patientId = createdPat.id
        }

        const userProfile = {
          uid,
          name: cleanName,
          email: cleanEmail,
          role,
          staffId,
          patientId,
          specialty,
          senior: role === 'doctor' ? senior : null,
          pinHash,
          status: 'Active',
          createdAt: new Date().toISOString(),
        }
        fsWrite('users', uid, userProfile)
        get().logAudit({
          action: 'ONBOARD_USER',
          actor: actor?.name || 'Super Admin',
          role: actor?.role || 'admin',
          target: `${cleanName} (${role})`,
          details: `Onboarded ${role} account (${cleanEmail})`,
        })
        return userProfile
      },
    }),
    {
      name: 'cl_care_store_v2',
      partialize: s => ({
        seniors: s.seniors,
        doctors: s.doctors,
        patients: s.patients,
        carePlans: s.carePlans,
        assessments: s.assessments,
        doctorPinHashes: s.doctorPinHashes,
        auditLogs: s.auditLogs,
      }),
    }
  )
)
