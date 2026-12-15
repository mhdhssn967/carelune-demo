# Phase 2 — Cloud Firestore Data Layer, Zustand Real-Time Store & RBAC Isolation

## Implemented Features
- **Real-Time Zustand + Firestore Store (`src/store/useCareStore.js`)**: Live `onSnapshot` listeners across `/seniors`, `/doctors`, `/patients`, `/carePlans`, and `/auditLogs`, plus automatic first-run `writeBatch` seeding and a `Firestore Live` status indicator in `AppLayout.jsx`.
- **Firestore-Backed Assignments & Registration**: `SeniorProfile.jsx`, `DoctorProfile.jsx`, and `Patients.jsx` persist assignments and patient registrations directly to Cloud Firestore with audit trail entries.
- **RBAC Security Rules (`firestore.rules`)**: Enforces role-scoped read/write isolation for `admin`, `senior`, `doctor`, and `patient`.

## Verification Screenshots

### 1. Super Admin Dashboard (`Firestore Live`)
![Admin Firestore Dashboard](./screenshots/phase2/01_admin_firestore_dashboard.png)

### 2. Senior Profile — Firestore Assignment (`/admin/seniors/SN-102`)
![Senior Profile Assignment](./screenshots/phase2/02_senior_profile_firestore_assignment.png)

### 3. Firestore Patient Registration Modal (`/admin/patients`)
![Register Patient Modal](./screenshots/phase2/03_register_patient_modal.png)

### 4. Senior RBAC-Scoped Dashboard (`/senior/dashboard`)
![Senior Dashboard](./screenshots/phase2/04_senior_rbac_dashboard.png)

### 5. Senior -> Doctor Patient Assignment (`/senior/doctors/DR-202`)
![Doctor Assignment](./screenshots/phase2/05_senior_doctor_patient_assignment.png)
