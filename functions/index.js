const { onCall, HttpsError } = require('firebase-functions/v2/https')
const admin = require('firebase-admin')
const crypto = require('node:crypto')

admin.initializeApp()
const db = admin.firestore()

const SALT = 'carelune_pin_v1_'
function hashPin(pin) {
  return crypto
    .createHash('sha256')
    .update(SALT + String(pin || '').trim())
    .digest('hex')
}

/**
 * Super Admin Callable: Create a user with Firebase Custom Claims (RBAC) & Firestore profile
 */
exports.createUserWithRole = onCall(async request => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.')
  }
  const callerSnap = await db.collection('users').doc(request.auth.uid).get()
  const callerRole = request.auth.token.role || callerSnap.data()?.role
  if (callerRole !== 'admin') {
    throw new HttpsError('permission-denied', 'Only Super Admin can onboard clinical accounts.')
  }

  const { email, password, name, role, specialty, senior, pin } = request.data || {}
  if (!email || !password || !name || !['admin', 'senior', 'doctor', 'patient'].includes(role)) {
    throw new HttpsError('invalid-argument', 'Missing required user fields or invalid role.')
  }

  const userRecord = await admin.auth().createUser({
    email: email.trim().toLowerCase(),
    password,
    displayName: name.trim(),
  })

  await admin.auth().setCustomUserClaims(userRecord.uid, { role })

  const pinHash = role === 'doctor' && pin ? hashPin(pin) : null
  const profile = {
    uid: userRecord.uid,
    email: userRecord.email,
    name: name.trim(),
    role,
    specialty: specialty || null,
    senior: role === 'doctor' ? senior || null : null,
    pinHash,
    status: 'Active',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  }

  await db.collection('users').doc(userRecord.uid).set(profile)
  await db.collection('auditLogs').add({
    action: 'ONBOARD_USER',
    actor: callerSnap.data()?.name || request.auth.token.email || 'Super Admin',
    role: 'admin',
    target: `${name} (${role})`,
    details: `Provisioned Firebase Auth account + Custom Claim role=${role}`,
    timestamp: new Date().toISOString(),
  })

  return { uid: userRecord.uid, role }
})

/**
 * Patient Session Callable: Verify Operational Doctor's PIN and issue scoped 20-min token
 */
exports.verifyDoctorPin = onCall(async request => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Patient session must be authenticated.')
  }

  const { doctorId, doctorName, patientId, pin } = request.data || {}
  if (!patientId || !pin || (!doctorId && !doctorName)) {
    throw new HttpsError('invalid-argument', 'Missing doctorId/doctorName, patientId, or pin.')
  }

  const patSnap = await db.collection('patients').doc(patientId).get()
  if (!patSnap.exists) {
    throw new HttpsError('not-found', 'Patient record not found.')
  }
  const pat = patSnap.data()

  let docRecord = null
  if (doctorId) {
    const dSnap = await db.collection('doctors').doc(doctorId).get()
    if (dSnap.exists) docRecord = dSnap.data()
  }
  if (!docRecord && doctorName) {
    const qSnap = await db.collection('doctors').where('name', '==', doctorName).limit(1).get()
    if (!qSnap.empty) docRecord = qSnap.docs[0].data()
  }

  if (!docRecord || pat.doctor !== docRecord.name) {
    await db.collection('auditLogs').add({
      action: 'PIN_ACCESS_DENIED',
      actor: doctorName || doctorId,
      role: 'doctor',
      target: patientId,
      details: 'Operational doctor is not assigned to this patient',
      timestamp: new Date().toISOString(),
    })
    throw new HttpsError('permission-denied', 'Operational doctor is not assigned to this patient.')
  }

  const incomingHash = hashPin(pin)
  if (!docRecord.pinHash || incomingHash !== docRecord.pinHash) {
    await db.collection('auditLogs').add({
      action: 'PIN_ACCESS_FAILED',
      actor: docRecord.name,
      role: 'doctor',
      target: `${pat.name} (${patientId})`,
      details: 'Invalid operational staff PIN entered on patient device',
      timestamp: new Date().toISOString(),
    })
    throw new HttpsError('permission-denied', 'Invalid operational staff PIN.')
  }

  const expiresAt = Date.now() + 20 * 60 * 1000
  const token = crypto.randomBytes(18).toString('hex')

  await db.collection('auditLogs').add({
    action: 'PIN_ACCESS_GRANTED',
    actor: docRecord.name,
    role: 'doctor',
    target: `${pat.name} (${patientId})`,
    details: 'Issued 20-minute scoped operational staff token from patient login',
    timestamp: new Date().toISOString(),
  })

  return {
    ok: true,
    session: {
      patientId,
      patientName: pat.name,
      doctorName: docRecord.name,
      token,
      expiresAt,
    },
  }
})
