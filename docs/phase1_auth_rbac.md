# Phase 1 — Firebase Authentication, Zustand Session & RBAC Guards

## Overview
Phase 1 replaces the prototype header role-switcher dropdown with real **Firebase Authentication** (`care-lune`), **Zustand** persisted session state (`useAuthStore`), official `/login`, `/forgot-password`, and `/unauthorized` screens, and strict `<RequireAuth>`, `<RoleNamespaceGuard>`, and `<RequireRole>` route guards.

## Implemented Features
- **Firebase SDK Initialization (`src/lib/firebase.js`, `.env`, `.env.example`)**: Connected to Firebase project `care-lune` (`auth`, `db`, `storage`, `analytics`, plus secondary app auth for Super Admin user onboarding).
- **Zustand Auth Store (`src/store/useAuthStore.js`)**: Persisted session (`cl_auth_session`) with `onAuthStateChanged` listener, Custom Claims + Firestore `/users/{uid}` role resolution, and automatic first-login provisioning for official clinical accounts.
- **Official Login & Reset (`src/pages/Login.jsx`, `src/pages/ForgotPassword.jsx`)**: Email/password sign-in and Firebase `sendPasswordResetEmail` recovery.
- **RBAC Route Guards (`src/components/auth/Guards.jsx`, `src/pages/Unauthorized.jsx`)**: Blocks unauthenticated access (`-> /login`) and cross-role URL tampering (`-> /unauthorized`). Removed the demo role switcher from `AppLayout.jsx`.

## Verification Screenshots

### 1. Official Sign In (`/login`)
![Official Login](./screenshots/phase1/01_official_login.png)

### 2. Firebase Password Reset (`/forgot-password`)
![Forgot Password](./screenshots/phase1/02_forgot_password.png)

### 3. Authenticated Super Admin Workspace (`/admin/dashboard`)
![Super Admin Authenticated](./screenshots/phase1/03_admin_authenticated_workspace.png)

### 4. RBAC Cross-Role Protection (`/unauthorized`)
![RBAC 403 Unauthorized](./screenshots/phase1/04_rbac_403_unauthorized.png)

### 5. Authenticated Operational Doctor Workspace (`/doctor/dashboard`)
![Operational Doctor Authenticated](./screenshots/phase1/05_doctor_authenticated_workspace.png)
