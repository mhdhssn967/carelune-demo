# Carelune — Complete User Workflow & Operations Guide

Welcome to **Carelune**, a role-based home-care and clinical coordination platform. This guide explains—step by step—how each role logs in, what every menu item does, and how the clinical workflow flows from **Super Admin** down to **Patient**.

---

## 0. Getting Started & Official Login (`/login`)

![Official Sign In](./docs/screenshots/phase1/01_official_login.png)

- **URL**: `/login` (visiting any protected route while signed out redirects here automatically).
- **Password Reset**: Click **Forgot password?** (`/forgot-password`) to send a Firebase password reset email.

![Forgot Password](./docs/screenshots/phase1/02_forgot_password.png)

- **RBAC Protection**: Each account is strictly locked to its role. Attempting to visit another role's URL (e.g., an Operational Doctor visiting `/admin/dashboard`) redirects to **Access Restricted (403)** (`/unauthorized`).

![RBAC 403 Unauthorized](./docs/screenshots/phase1/04_rbac_403_unauthorized.png)
- **Official Demo Credentials** (Password for all: `Carelune@2026`):
  - **Super Admin**: `sarah.wilson@carelune.com`
  - **Senior Medical Professional**: `michael.thomas@carelune.com`
  - **Operational Doctor**: `rahul.menon@carelune.com` *(Default Staff PIN: `1234`)*
  - **Patient**: `john.mathew@carelune.com`

---

## 1. Phase 1: Super Admin (`Dr. Sarah Wilson` · `/admin/*`)

The **Super Admin** has organization-wide visibility and manages seniors, operational doctors, patients, onboarding, and audit logs.

### Menu & Features
1. **Dashboard (`/admin/dashboard`)**
   ![Super Admin Dashboard](./docs/screenshots/phase2/01_admin_firestore_dashboard.png)
   - **Firestore Live Badge**: Shows real-time Cloud Firestore sync status.
   - **Pill KPIs**: Total Patients, Senior Professionals, Operational Doctors, Active Care Plans, and Pending Care Tasks.
   - **Patient Care Overview**: Area chart with Daily (`D`), Weekly (`W`), Monthly (`M`), and Yearly (`Y`) toggles.
   - **Care Operations & Alerts** & **Recent RBAC & Clinical Audit Trail**: Live operational alerts and recent security/clinical events.
   - **Right Panel**: Monthly calendar and **Upcoming Visits** timeline.
   - **Live Consultation Banner**: Whenever an Operational Doctor starts a video call, a **Live Consultation Active** banner appears at the top with a **Join to Monitor** button.
   ![Admin Live Monitoring Banner](./docs/screenshots/phase5/02_admin_live_call_monitoring_banner.png)

2. **Seniors (`/admin/seniors`)**
   - Lists all Senior Medical Professionals with their specialty, doctor count, patient count, and status.
   - **Register Senior**: Click **Register Senior** to add a new senior medical professional.
   - **Senior Profile (`/admin/seniors/:id`)**: Click any senior row to open their profile, where you can **Assign** Operational Doctors and Patients to that senior.
   ![Senior Profile Assignment](./docs/screenshots/phase2/02_senior_profile_firestore_assignment.png)

3. **Operational Doctors (`/admin/doctors`)**
   - Lists all operational doctors across the organization, their supervising senior, patient count, and availability.
   - **Add Operational Doctor**: Click **Add Operational Doctor**, enter their details + Staff PIN, and choose their supervising Senior.
   - Clicking a doctor opens their profile (`/admin/doctors/:id`) to view/assign patients.

4. **Patients (`/admin/patients`)**
   ![Register Patient Modal](./docs/screenshots/phase2/03_register_patient_modal.png)
   - Search and filter all patients by status (`Active`, `Under Observation`, `Critical Attention`, `Discharged`).
   - **Add New Patient**: Click **Add New Patient**, enter Full Name, Age, Primary Diagnosis, and **Assign Senior** *(Super Admin assigns only the Senior; the Senior will assign the Operational Doctor)*.
   - Clicking any patient opens their full profile (`/admin/patients/:id`).

5. **Care Plans (`/admin/care-plans`)**
   - Create and manage structured care plans for any patient, including clinical parameters, checklist subtasks, and pre/post-session notes.

6. **Onboarding & Audit (`/admin/audit-logs`)**
   ![Onboarding, Staff PINs & Audit Logs](./docs/screenshots/phase4/04_onboarded_doctor_and_audit_trail.png)
   - **Onboard Clinical Staff or Patient**: Provision new Firebase Auth accounts with RBAC roles (`senior`, `doctor`, `patient`) without signing out of Super Admin.
   - **Operational Staff PIN Management**: Rotate any operational doctor's salted SHA-256 PIN.
   - **Firestore Immutable Audit Logs**: Searchable table of every login, assignment, care plan save, PIN attempt, and video call.

---

## 2. Phase 2: Senior Medical Professional (`Dr. Michael Thomas` · `/senior/*`)

A **Senior Medical Professional** supervises their own operational doctors and patients, and assigns operational doctors to patients.

### Menu & Features
1. **Dashboard (`/senior/dashboard`)**
   ![Senior Dashboard](./docs/screenshots/phase2/04_senior_rbac_dashboard.png)
   - **Pill KPIs**: My Operational Doctors, My Assigned Patients, and Senior Lead.
   - **Operational Doctors Under [Senior]**: Clickable list of doctors under your supervision.
   - **Assigned Patients**: Clickable list of patients assigned to you.
   - **Live Consultation Banner**: Appears when one of your operational doctors starts a video call, allowing you to **Join to Monitor**.

2. **My Doctors (`/senior/doctors`)**
   - Lists only operational doctors assigned under you.
   - **Add Operational Doctor**: Click **Add Operational Doctor** to add a new doctor directly under your supervision.
   - **Doctor Profile (`/senior/doctors/:id`)**: Click any doctor to view their assigned patients and **Assign** your supervised patients to them.
   ![Senior Doctor Patient Assignment](./docs/screenshots/phase2/05_senior_doctor_patient_assignment.png)

3. **My Patients (`/senior/patients`)**
   - Lists only patients assigned under you, with search and status filters. Clicking a patient opens their profile (`/senior/patients/:id`).

---

## 3. Phase 3: Operational Doctor (`Dr. Rahul Menon` · `/doctor/*`)

An **Operational Doctor** executes home-care visits, manages care plan checklists, records pre/post-session notes, and conducts monitored video consultations.

### Menu & Features
1. **Dashboard (`/doctor/dashboard`)**
   ![Operational Doctor Dashboard](./docs/screenshots/phase1/05_doctor_authenticated_workspace.png)
   - **Pill KPIs**: My Patients, Active Care, and Needs Attention.
   - **Patients Under [Doctor]**: Clickable list of patients assigned to you.

2. **My Patients (`/doctor/patients`)**
   - Search and filter your assigned patients. Clicking a patient opens their profile (`/doctor/patients/:id`):
     - **Overview**: Assigned Senior, Operational Doctor, Diagnosis, Conditions, Allergies, Medications, and Doctor Notes.
     - **Doctor Tasks**: Click the doctor's name to open the **OP Doc Login** PIN modal (`1234` default), unlock tasks, update Status/Diagnosis/Medications/Notes, and save changes.
     - **Care Plan, Vitals, Visits, Documents**: View vitals charts, visit history, and upload medical documents to Firebase Storage.
     - **Initiate Video Call**: Starts a monitored Carelune Meet call with the patient, automatically notifying the **Senior Doctor** and **Super Admin**.
     ![Monitored Video Call](./docs/screenshots/phase5/01_doctor_monitored_call_with_live_log.png)

3. **Care Plans (`/doctor/care-plans`)**
   ![Care Plans with Voice Notes](./docs/screenshots/phase3/02_voice_notes_uploaded_and_synced.png)
   - **Assigned Parameters**: View or set clinical targets on each task (e.g., `Rehab — 10 leg flexions`).
   - **Before Starting (Pre-Session)**: Add baseline text notes and/or click **Record Voice** to attach a pre-session voice note.
   - **Checklist Execution**: Check off subtasks as they are completed.
   - **After Session (Post-Session)**: Add outcome text notes and/or record a post-session voice summary, then click **Save Plan**.

---

## 4. Phase 4: Patient (`John Mathew` · `/patient/*`) & OP Doc Login

The **Patient** view is strictly read-only for the patient's own data, with a secure **OP Doc Login** modal for visiting operational doctors.

### Menu & Features
1. **My Overview (`/patient/dashboard`)**
   - **Patient Header**: Name, ID, age, last visit, and current status badge.
   - **My Care Team**: Shows your assigned **Operational Doctor**, **Senior Doctor**, and a link to **View My Care Plan**.
   - **Medical Summary & Vitals**: Displays diagnosis, medications, allergies, and Systolic BP / Blood Glucose / Oxygen Saturation charts.

2. **How Operational Doctors Work from the Patient Login (`OP Doc Login`)**
   ![Patient Scoped Staff PIN Session](./docs/screenshots/phase4/02_patient_scoped_staff_pin_unlocked.png)
   - When an Operational Doctor visits the patient and uses the patient's logged-in device:
     1. Under **My Care Team**, click the **OP Doc Login** button next to the Operational Doctor's name.
     2. A **PIN Modal** opens—enter the doctor's 4–6 digit PIN *(default: `1234`)*.
     3. Once verified, a **20-minute Scoped Operational Staff Session** unlocks directly on the page:
        - Check off assigned **Care Plan Checklists**.
        - Update **Status**, **Diagnosis**, and **Medications**, then click **Save Changes**.
        - Click **Initiate Monitored Call** to start a video consultation with Senior & Super Admin monitoring.
        - Click **Lock Session** when finished.

3. **My Care Plan (`/patient/care-plans`)**
   ![Patient Read-Only Care Plan](./docs/screenshots/phase3/04_patient_readonly_synced_careplan.png)
   - Read-only view of the patient's active care plan, assigned parameters, and overall completion percentage.
