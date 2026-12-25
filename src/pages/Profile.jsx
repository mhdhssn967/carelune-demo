import { useState } from 'react'
import { useParams, Link, useOutletContext } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { ArrowLeft, Lock, Unlock, Video, Upload, FileText, ShieldCheck, X } from 'lucide-react'
import { Avatar, Badge, Page } from '../components/common/ui'
import { ROLES } from '../data/nav'
import { useCareStore } from '../store/useCareStore'
import { uploadPatientDocument } from '../lib/storageUpload'
import AssessmentPanel from '../components/assessments/AssessmentPanel'

const d = ['Dec 1', 'Dec 2', 'Dec 3', 'Dec 4', 'Dec 5', 'Dec 6', 'Dec 7']
const vit = d.map((x, i) => ({ x, sys: 138 - i * 2 + (i % 2) * 3, glu: 128 - i * 3 + (i % 3) * 4, spo2: 94 + (i % 3) }))
const TABS = ['Overview', 'Doctor Tasks', 'Assessments', 'Care Plan', 'Vitals', 'Visits', 'Documents']

export default function Profile() {
  const { id } = useParams()
  const { role, authUser, startCall } = useOutletContext()
  const currentUser = authUser?.name || ROLES[role]?.user
  const {
    patients,
    carePlans,
    staffPinSession,
    verifyStaffPinForPatient,
    lockStaffPinSession,
    updatePatient,
    updateCarePlan,
  } = useCareStore()

  const [t, setT] = useState('Overview')
  const [pinOpen, setPinOpen] = useState(false)
  const [pin, setPin] = useState('')
  const [pinErr, setPinErr] = useState('')
  const [savedMsg, setSavedMsg] = useState('')
  const [uploadingDoc, setUploadingDoc] = useState(false)

  const p = patients.find(x => x.id === id)
  if (!p) return <div className="card p-10 text-center text-mute">Patient not found.</div>

  // RBAC Data Isolation Check
  if (role === 'senior' && p.senior !== currentUser) {
    return <Page title="Access Restricted" sub="This patient is not under your supervision." />
  }
  if (role === 'doctor' && p.doctor !== currentUser) {
    return <Page title="Access Restricted" sub="This patient is not assigned to you." />
  }

  const [notes, setNotes] = useState(p.notes || 'Vitals stable, wound healing well.')
  const [diag, setDiag] = useState(p.diagnosis || 'Hip replacement recovery')
  const [meds, setMeds] = useState(p.medications || 'Amlodipine 5mg, Metformin 500mg')
  const [status, setStatus] = useState(p.status || 'Active')

  const unlocked =
    role === 'admin' ||
    (staffPinSession &&
      staffPinSession.patientId === p.id &&
      staffPinSession.doctorName === p.doctor &&
      staffPinSession.expiresAt > Date.now())

  const patientPlan = carePlans.find(cp => cp.patientId === p.id || cp.patient === p.name)

  const Row = ({ k, v }) => (
    <div className="flex justify-between py-2.5 border-t border-line text-sm first:border-0">
      <span className="text-mute">{k}</span>
      <span className="font-medium text-right">{v}</span>
    </div>
  )

  const unlockTasks = async e => {
    e.preventDefault()
    setPinErr('')
    const res = await verifyStaffPinForPatient({
      doctorName: p.doctor,
      patientId: p.id,
      rawPin: pin,
    })
    if (res.ok) {
      setPin('')
      setPinOpen(false)
    } else {
      setPinErr(res.error)
    }
  }

  const togglePlanTaskItem = (taskIdx, itemIdx) => {
    if (!patientPlan) return
    updateCarePlan(
      patientPlan.id,
      pl => ({
        ...pl,
        tasks: pl.tasks.map((task, ti) =>
          ti === taskIdx
            ? { ...task, items: task.items.map((it, ii) => (ii === itemIdx ? { ...it, done: !it.done } : it)) }
            : task
        ),
      }),
      true,
      authUser
    )
  }

  const saveChanges = e => {
    e.preventDefault()
    updatePatient(
      p.id,
      { status, diagnosis: diag, medications: meds, notes, last: 'Today' },
      authUser
    )
    setSavedMsg('Changes saved to Cloud Firestore')
    setTimeout(() => setSavedMsg(''), 2500)
  }

  const handleDocUpload = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingDoc(true)
    try {
      const uploaded = await uploadPatientDocument(p.id, file)
      const nextDocs = [
        { name: file.name, uploadedAt: 'Today', url: uploaded.url, storageMode: uploaded.mode },
        ...(p.documents || []),
      ]
      updatePatient(p.id, { documents: nextDocs }, authUser)
    } finally {
      setUploadingDoc(false)
    }
  }

  return (
    <div>
      <Link to={`/${role}/patients`} className="text-xs text-mute flex items-center gap-1 mb-3"><ArrowLeft size={13} />Patients</Link>
      <div className="card p-5 flex items-center gap-4 mb-5 flex-wrap">
        <Avatar name={p.name} size={56} />
        <div>
          <div className="font-bold text-lg">{p.name}</div>
          <div className="text-xs text-mute">{p.id} · {p.age} yrs</div>
        </div>
        <div className="ml-auto flex items-center gap-2.5">
          <button
            onClick={() => startCall({ patient: p.name, patientId: p.id, doctor: p.doctor, senior: p.senior })}
            className="bg-navy text-white rounded-full px-4 py-2 text-xs font-medium flex items-center gap-1.5 hover:opacity-90"
            title="Starts monitored video call with Senior & Super Admin"
          >
            <Video size={14} /> Initiate Video Call
          </button>
          <Badge s={p.status} />
        </div>
      </div>

      <div className="flex gap-1 mb-5 overflow-x-auto">
        {TABS.map(x => (
          <button key={x} onClick={() => setT(x)} className={`px-4 py-2 rounded-full text-sm whitespace-nowrap ${t === x ? 'bg-pink text-navy font-semibold' : 'text-mute'}`}>{x}</button>
        ))}
      </div>

      {t === 'Overview' && (
        <div className="grid md:grid-cols-2 gap-5">
          <div className="card p-5">
            <Row k="Senior" v={p.senior} />
            <Row k="Operational Doctor" v={p.doctor} />
            <Row k="Last visit" v={p.last} />
            <Row k="Doctor Notes" v={p.notes || notes} />
          </div>
          <div className="card p-5">
            <Row k="Diagnosis" v={p.diagnosis || diag} />
            <Row k="Conditions" v={p.conditions || 'Hypertension, Type 2 diabetes'} />
            <Row k="Allergies" v={p.allergies || 'Penicillin'} />
            <Row k="Medications" v={p.medications || meds} />
          </div>
        </div>
      )}

      {t === 'Doctor Tasks' && (
        <div className="card p-5">
          <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
            <button
              onClick={() => setPinOpen(true)}
              className="flex items-center gap-3 text-left hover:bg-bg/60 p-2 -m-2 rounded-xl transition"
            >
              <Avatar name={p.doctor} />
              <div>
                <div className="text-sm font-semibold flex items-center gap-1.5">
                  {p.doctor}
                  {unlocked ? <Unlock size={13} className="text-teal-700" /> : <Lock size={13} className="text-mute" />}
                </div>
                <div className="text-xs text-mute">
                  {unlocked ? `Verified clinical controls for ${p.name}` : 'Click to verify PIN and unlock clinical tasks & updates'}
                </div>
              </div>
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={() => startCall({ patient: p.name, patientId: p.id, doctor: p.doctor, senior: p.senior })}
                className="bg-pink text-navy rounded-full px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5"
              >
                <Video size={14} /> Start Monitored Call
              </button>
              {unlocked && role !== 'admin' && (
                <button
                  onClick={() => { lockStaffPinSession(); setPinOpen(false) }}
                  className="border border-line rounded-full px-3 py-2 text-xs text-mute"
                >
                  Lock
                </button>
              )}
            </div>
          </div>

          {!unlocked ? (
            <div className="py-6 text-center text-xs text-mute">
              Click on <b>{p.doctor}</b> above to open the PIN login modal and view your tasks for {p.name}.
            </div>
          ) : (
            <div className="space-y-5 mt-2">
              <div className="text-[11px] text-teal-700 flex items-center gap-1.5">
                <ShieldCheck size={13} /> Clinical access verified & logged in Firestore Audit Trail
              </div>

              {patientPlan?.tasks?.length ? (
                <div className="space-y-2.5">
                  {patientPlan.tasks.map((task, ti) => (
                    <div key={task.id || ti} className="rounded-xl bg-bg/60 p-3">
                      <div className="text-xs font-semibold">{task.title} {task.params ? <span className="text-teal-700 font-normal">· {task.params}</span> : null}</div>
                      <div className="mt-2 space-y-1">
                        {task.items.map((it, ii) => (
                          <label key={ii} className="flex items-center gap-2.5 py-1 text-sm cursor-pointer">
                            <input
                              type="checkbox"
                              checked={it.done}
                              onChange={() => togglePlanTaskItem(ti, ii)}
                              className="accent-[#91C9C3] w-4 h-4"
                            />
                            <span className={it.done ? 'line-through text-mute' : ''}>{it.t}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-mute">No care plan tasks created for {p.name} yet.</div>
              )}

              <form onSubmit={saveChanges} className="border-t border-line pt-4 space-y-3">
                <div className="text-sm font-semibold">Update Patient Clinical Details</div>
                <div className="grid md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-mute block mb-1">Status</label>
                    <select value={status} onChange={e => setStatus(e.target.value)} className="w-full border border-line rounded-xl px-3 py-2 text-sm outline-none">
                      {['Active', 'Under Observation', 'Critical Attention', 'Discharged'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-mute block mb-1">Diagnosis</label>
                    <input value={diag} onChange={e => setDiag(e.target.value)} className="w-full border border-line rounded-xl px-3 py-2 text-sm outline-none" />
                  </div>
                  <div>
                    <label className="text-xs text-mute block mb-1">Medications</label>
                    <input value={meds} onChange={e => setMeds(e.target.value)} className="w-full border border-line rounded-xl px-3 py-2 text-sm outline-none" />
                  </div>
                  <div>
                    <label className="text-xs text-mute block mb-1">Doctor Notes</label>
                    <input value={notes} onChange={e => setNotes(e.target.value)} className="w-full border border-line rounded-xl px-3 py-2 text-sm outline-none" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button type="submit" className="bg-navy text-white rounded-full px-5 py-2 text-xs font-semibold">Save Changes</button>
                  {savedMsg && <span className="text-xs text-teal-700 font-medium">{savedMsg}</span>}
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {t === 'Assessments' && (
        <AssessmentPanel patient={p} role={role} authUser={authUser} />
      )}

      {t === 'Care Plan' && (
        <div className="card p-5 text-sm">
          Active plan: <b>{patientPlan?.name || 'Post-Surgical Recovery'}</b> — manage parameters & voice notes in{' '}
          {role === 'senior' ? <b>Care Plans (Operational Doctor / Super Admin)</b> : <Link className="underline text-teal-700" to={`/${role}/care-plans`}>Care Plans</Link>}.
        </div>
      )}

      {t === 'Vitals' && (
        <div className="grid md:grid-cols-3 gap-5">
          {[['Systolic BP (mmHg)', 'sys', '#DDAFC3'], ['Blood glucose (mg/dL)', 'glu', '#91C9C3'], ['Oxygen saturation (%)', 'spo2', '#202033']].map(([n, k, c]) => (
            <div key={k} className="card p-4">
              <div className="text-sm font-semibold mb-2">{n}</div>
              <ResponsiveContainer width="100%" height={150}><LineChart data={vit}><XAxis dataKey="x" hide /><YAxis hide domain={['auto', 'auto']} /><Tooltip /><Line type="monotone" dataKey={k} stroke={c} strokeWidth={2.5} dot={false} /></LineChart></ResponsiveContainer>
            </div>
          ))}
        </div>
      )}

      {t === 'Visits' && (
        <div className="card p-5 space-y-3 text-sm">
          {[['Dec 14', 'Clinical assessment', p.notes || 'Vitals stable, wound healing well'], ['Dec 6', 'Post-surgical check', 'Wound dressing updated'], ['Dec 3', 'Physiotherapy', 'Walked 40m with support']].map(v => (
            <div key={v[0]} className="flex gap-4"><span className="text-mute w-14">{v[0]}</span><div><b>{v[1]}</b><div className="text-xs text-mute">{v[2]}</div></div></div>
          ))}
        </div>
      )}

      {t === 'Documents' && (
        <div className="card p-5 space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <div className="font-semibold text-xs text-mute">Medical Records (Firebase Storage)</div>
            {(role === 'admin' || role === 'doctor') && (
              <label className="bg-navy text-white rounded-full px-3.5 py-1.5 text-xs font-medium flex items-center gap-1.5 cursor-pointer">
                <Upload size={13} /> {uploadingDoc ? 'Uploading…' : 'Upload File'}
                <input type="file" onChange={handleDocUpload} className="hidden" />
              </label>
            )}
          </div>
          {(p.documents || []).map((docItem, idx) => {
            const label = typeof docItem === 'string' ? docItem : docItem.name
            const meta = typeof docItem === 'string' ? '' : docItem.uploadedAt
            return (
              <div key={idx} className="border border-line rounded-xl px-4 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileText size={15} className="text-teal-700" />
                  <span>{label}</span>
                </div>
                {meta && <span className="text-xs text-mute">{meta}</span>}
              </div>
            )
          })}
        </div>
      )}
      {pinOpen && !unlocked && (
        <div className="fixed inset-0 bg-navy/40 grid place-items-center z-40 p-4">
          <form onSubmit={unlockTasks} className="card p-6 w-full max-w-sm space-y-3.5">
            <div className="flex justify-between items-center font-semibold text-sm">
              <span className="flex items-center gap-2"><Lock size={15} className="text-teal-700" /> OP Doc Login · {p.doctor}</span>
              <button type="button" onClick={() => setPinOpen(false)}><X size={18} /></button>
            </div>
            <p className="text-xs text-mute">
              Enter Operational Doctor PIN <span className="font-medium">(Default: 1234)</span> to unlock clinical tasks & updates for {p.name}.
            </p>
            <input
              type="password"
              value={pin}
              onChange={e => setPin(e.target.value)}
              placeholder="Enter 4–6 digit PIN"
              className="w-full border border-line rounded-xl px-3.5 py-2.5 text-sm outline-none"
              autoFocus
            />
            {pinErr && <div className="text-xs text-red-500">{pinErr}</div>}
            <button type="submit" className="w-full bg-navy text-white rounded-full py-2.5 text-xs font-semibold">
              Verify PIN & Unlock
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
