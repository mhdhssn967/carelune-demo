# Carelune — Platform Overview

Carelune is a role-based home-care and clinical coordination platform built with **React**, **Vite**, **Tailwind CSS**, **React Router**, and **Recharts**. It provides tailored dashboards, directories, care plans, and monitored video consultations for four user roles: **Super Admin**, **Senior Medical Professional**, **Operational Doctor**, and **Patient**.

---

## 1. Role-Based Access & Navigation

Each role has a scoped navigation menu and data view (switchable via the demo role selector in the top bar):

- **Super Admin (`Dr. Sarah Wilson` · `/admin/*`)**
  - **Dashboard**: Organization-wide KPIs (pill cards), Patient Care Overview chart (Daily/Weekly/Monthly/Yearly), Care Operations & Alerts, System Activity, Patient Distribution, and Calendar/Upcoming Visits.
  - **Seniors (`/admin/seniors`)**: View all senior medical professionals. Clicking any senior opens their profile (`/admin/seniors/:id`), where Super Admin can assign **Operational Doctors** and **Patients** to that senior.
  - **Operational Doctors (`/admin/doctors`)**: View all operational doctors, their assigned senior, patient count, and availability.
  - **Patients (`/admin/patients`)**: Search, filter, and register new patients.
  - **Care Plans (`/admin/care-plans`)**: Create and manage care plans, parameters, and checklists for any patient.

- **Senior Medical Professional (`Dr. Michael Thomas` · `/senior/*`)**
  - **Dashboard**: Scoped KPIs and quick lists of **Operational Doctors** and **Assigned Patients** under this senior.
  - **My Doctors (`/senior/doctors`)**: View operational doctors under this senior. Clicking a doctor opens their profile (`/senior/doctors/:id`) to assign patients to them.
  - **My Patients (`/senior/patients`)**: View patients assigned under this senior.

- **Operational Doctor (`Dr. Rahul Menon` · `/doctor/*`)**
  - **Dashboard**: Scoped KPIs and list of patients assigned to this doctor.
  - **My Patients (`/doctor/patients`)**: Search and filter assigned patients. Clicking a patient opens their profile (`/doctor/patients/:id`).
  - **Care Plans (`/doctor/care-plans`)**: Execute checklists, set clinical parameters, and record pre/post-session notes for assigned patients.

- **Patient (`John Mathew` · `/patient/*`)**
  - **My Overview (`/patient/dashboard`)**: View personal status, **My Care Team**, **Medical Summary**, and **Vitals** charts. Includes **Doctor Access** (clicking the Operational Doctor's name and entering PIN `1234` unlocks doctor tasks, patient detail updates, and monitored video calls from the patient's login).
  - **My Care Plan (`/patient/care-plans`)**: Read-only view of the patient's active care plan and checklist progress.

---

## 2. Core Features

### Care Plans, Parameters & Pre/Post-Session Notes
- **Clinical Parameters**: Supervising doctors can attach specific targets to any task (e.g., `Rehab — 10 leg flexions`).
- **Pre-Session Check-In**: Operational doctors can add a **text note** or **voice note** before starting a task/session.
- **Post-Session Wrap-Up**: Operational doctors can add a **text summary** or **voice note** after ending a session.

### Patient Profile & PIN-Protected Doctor Access
- **Tabs**: Overview, Doctor Tasks, Care Plan, Vitals, Visits, and Documents.
- **PIN Unlock (`1234` example)**: Operational doctors can unlock their task list and update patient **Status**, **Diagnosis**, **Medications**, and **Doctor Notes** from either the Patient Profile or the Patient's own dashboard.

### Monitored Video Calls (Carelune Meet)
- Accessible from the top-bar **Video Call** button on every page, or via **Initiate Video Call** inside a patient's profile.
- Opens an example Google Meet–style floating call window with mic, camera, screen-share, and end-call controls, automatically adding the **Senior Doctor** and **Super Admin** with **Monitoring** badges.

### Responsive Layout & Persistence
- **Mobile-First Navigation**: Bottom pill navigation bar on mobile (`< sm`) and left vertical pill sidebar on desktop.
- **Local Persistence**: Patient records, doctor assignments, and care plans persist in `localStorage` (`cl_patients`, `cl_doctors`, `cl_plans`).
- **Vercel SPA Support**: Configured with `vercel.json` rewrites for client-side routing.
