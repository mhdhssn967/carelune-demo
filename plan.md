# Carelune — Production Readiness Plan

This plan outlines the architecture and step-by-step migration from the current prototype (`localStorage` + demo role switcher) to a production-ready healthcare coordination platform using **Zustand**, **Firebase Authentication**, **Cloud Firestore**, and **Firebase Storage**.

---

## 1. Target Tech Stack
- **State Management**: `zustand` (with `persist` middleware for session/UI preferences).
- **Authentication**: **Firebase Auth** (Email/Password + Custom Claims for RBAC).
- **Database**: **Cloud Firestore** (real-time `onSnapshot` listeners, indexed queries).
- **File & Voice Storage**: **Firebase Storage** (pre/post-session voice recordings, medical documents).
- **Security**: **Firestore Security Rules** + **Storage Security Rules** + **Cloud Functions** (for admin user creation, custom claims, and PIN verification).

---

## 2. Authentication & Official Login Flow

### 2.1 Replacing the Demo Role Switcher
- Remove the `<select>` role switcher in `AppLayout.jsx` for production builds.
- Add dedicated routes:
  - `/login` — Email & Password sign-in screen.
  - `/forgot-password` — Firebase `sendPasswordResetEmail` flow.
  - `/unauthorized` — Shown when a user attempts to access a route outside their role.
- Wrap routes in `<RequireAuth>` and `<RequireRole allowed={[...]} />` guards.

### 2.2 Role-Based Access Control (RBAC)
Store the user's role in **Firebase Auth Custom Claims** (`role: 'admin' | 'senior' | 'doctor' | 'patient'`) and mirror basic profile metadata in `/users/{uid}`:
- **Super Admin (`admin`)**: Full read/write across all seniors, operational doctors, patients, and care plans.
- **Senior Medical Professional (`senior`)**: Read/write operational doctors assigned to them (`seniorId == uid`), read/assign patients under them, read care plans/notes for their patients.
- **Operational Doctor (`doctor`)**: Read/write only patients assigned to them (`doctorId == uid`), execute care plan checklists, upload pre/post-session text & voice notes.
- **Patient (`patient`)**: Read-only access to their own profile, vitals, care plan, and medical summary (`patientId == uid`).

---

## 3. Code/PIN-Based Operational Staff Access (From Patient Login)
When an operational doctor is physically with a patient who is logged in on their own device:
1. **PIN Setup**: Each operational doctor sets a 4–6 digit PIN during onboarding; the PIN is hashed (e.g., `bcrypt` / `argon2`) and stored on the server/Cloud Function—never in plain text on the client.
2. **Verification Flow**:
   - On the Patient Dashboard, clicking the Operational Doctor's name opens the **Staff Access** modal.
   - The doctor enters their PIN, which calls a **Firebase Cloud Function** (`verifyDoctorPin({ doctorId, patientId, pin })`).
   - The Cloud Function verifies:
     1. The PIN matches the doctor's hash.
     2. The doctor is actively assigned to `patientId`.
   - On success, it returns a short-lived **scoped session token** (e.g., 15–30 minutes) and writes an entry to `/auditLogs`.
3. **Scoped Capabilities**: While active, the doctor can check off tasks, record pre/post-session notes, update patient status/medications, and initiate a monitored video call.

---

## 4. Cloud Firestore Data Model

### `/users/{uid}`
```json
{
  "uid": "string",
  "name": "Dr. Rahul Menon",
  "email": "rahul@carelune.com",
  "role": "doctor",
  "specialty": "Post-Surgical Care",
  "seniorId": "uid_of_senior",
  "status": "Available",
  "createdAt": "timestamp"
}
```

### `/patients/{patientId}`
```json
{
  "id": "CL-1001",
  "userId": "uid_of_patient",
  "name": "John Mathew",
  "age": 68,
  "seniorId": "uid_of_senior",
  "doctorId": "uid_of_doctor",
  "status": "Active",
  "diagnosis": "Hip replacement recovery",
  "medications": ["Amlodipine 5mg", "Metformin 500mg"],
  "allergies": ["Penicillin"],
  "lastVisit": "timestamp"
}
```

### `/carePlans/{planId}`
```json
{
  "patientId": "CL-1001",
  "name": "Post-Surgical Recovery",
  "seniorId": "uid_of_senior",
  "doctorId": "uid_of_doctor",
  "updatedAt": "timestamp"
}
```

### `/carePlans/{planId}/tasks/{taskId}`
```json
{
  "title": "Physiotherapy",
  "params": "Rehab — 10 leg flexions",
  "doctorId": "uid_of_doctor",
  "status": "In Progress",
  "freq": "Daily",
  "items": [{ "t": "Assisted limb movement", "done": true }],
  "preNote": {
    "text": "Patient rested well, ready for session.",
    "voiceUrl": "gs://.../pre_1734150000.webm",
    "createdAt": "timestamp"
  },
  "postNote": {
    "text": "Completed 10 leg flexions with minimal discomfort.",
    "voiceUrl": "gs://.../post_1734151800.webm",
    "createdAt": "timestamp"
  }
}
```

### `/auditLogs/{logId}`
- Records sensitive actions: role changes, doctor/patient assignments, PIN-based staff access, and monitored video call initiations.

---

## 5. Firebase Storage Structure & Voice Notes
- **Voice Recordings**:
  - Path: `voice-notes/{patientId}/{planId}/{taskId}/{pre|post}_{timestamp}.webm`
  - Upload via `uploadBytesResumable` from `MediaRecorder` blob, then save the download URL in Firestore (`preNote.voiceUrl` / `postNote.voiceUrl`).
- **Medical Documents**:
  - Path: `documents/{patientId}/{documentId}_{fileName}`
- **Storage Rules**:
  - Only authenticated `admin`, assigned `senior`, or assigned `doctor` can upload/read `voice-notes` for that `patientId`.
  - `patient` can read their own `documents/{patientId}/**`.

---

## 6. Zustand Store Architecture

Create modular stores under `src/store/`:
- **`useAuthStore.js`**:
  - `user`, `role`, `loading`, `login(email, password)`, `logout()`, `initAuthListener()`.
- **`useCareStore.js`**:
  - `seniors`, `doctors`, `patients`, `carePlans`, `activeTasks`.
  - Subscribes to role-scoped Firestore queries via `onSnapshot` and cleans up listeners on logout.
  - Actions: `assignDoctorToSenior`, `assignPatientToSenior`, `assignPatientToDoctor`, `updateTask`, `uploadVoiceNote`.
- **`useCallStore.js`**:
  - `callOpen`, `callInfo`, `startCall()`, `endCall()`.

---

## 7. Phased Implementation Roadmap

### Phase 1 — Firebase Setup & Auth
1. Install dependencies: `npm install firebase zustand`.
2. Add `src/lib/firebase.js` with `initializeApp`, `getAuth`, `getFirestore`, `getStorage`.
3. Build `useAuthStore` and `/login` page; add `<RequireAuth>` and `<RequireRole>` route guards.

### Phase 2 — Firestore & RBAC Rules
1. Migrate `mock.js` seed data into Firestore collections.
2. Replace `localStorage` reads/writes in `Directory.jsx`, `SeniorProfile.jsx`, `DoctorProfile.jsx`, `Patients.jsx`, and `Dashboard.jsx` with `useCareStore` Firestore queries.
3. Deploy `firestore.rules` enforcing role-based read/write isolation.

### Phase 3 — Care Plans & Voice Storage
1. Update `VoiceRecorder` in `CarePlans.jsx` to upload `.webm` blobs to **Firebase Storage** and store the `voiceUrl` in Firestore.
2. Deploy `storage.rules` restricting access by `patientId` and assigned staff.

### Phase 4 — Cloud Functions & PIN Access
1. Implement Cloud Function `verifyDoctorPin` for secure, audited operational staff login from the patient's dashboard.
2. Implement Cloud Function `createUserWithRole` for Super Admin to onboard Seniors, Doctors, and Patients.

### Phase 5 — Video Calls, Testing & Deployment
1. Integrate a real WebRTC provider (e.g., Daily.co, LiveKit, or Twilio) into `VideoCall.jsx` with room tokens for Patient, Operational Doctor, Senior, and Super Admin (monitoring).
2. Add end-to-end tests for each role's permissions and deploy to Vercel with environment variables (`VITE_FIREBASE_*`).
