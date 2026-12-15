# Phase 5 — Real-Time Monitored Video Calls & Production Release Readiness

## Implemented Features
- **Real-Time Firestore Video Rooms (`src/store/useCallStore.js`)**: Creates and syncs active `status == "live"` rooms in Cloud Firestore `/videoCalls/{roomCode}` via `onSnapshot`.
- **Supervisor Live Monitoring Banner (`src/layouts/AppLayout.jsx`)**: Alerts Senior Medical Professionals and Super Admin whenever a supervised consultation is active, with one-click **Join to Monitor**.
- **WebRTC Camera Stream & Live Clinical Log (`src/components/common/VideoCall.jsx`)**: Local webcam preview (`getUserMedia`), elapsed timer, monitoring badges, real-time Firestore call log drawer, and audited `VIDEO_CALL_STARTED` / `VIDEO_CALL_ENDED` events.

## Verification Screenshots

### 1. Operational Doctor Monitored Call & Live Clinical Log (`/doctor/patients/CL-1001`)
![Doctor Monitored Call](./screenshots/phase5/01_doctor_monitored_call_with_live_log.png)

### 2. Super Admin Live Consultation Monitoring Banner (`/admin/dashboard`)
![Admin Monitoring Banner](./screenshots/phase5/02_admin_live_call_monitoring_banner.png)

### 3. Super Admin Joined Live Room in Monitoring Mode (`/admin/dashboard`)
![Admin Joined Monitoring Room](./screenshots/phase5/03_admin_joined_live_monitoring_room.png)

### 4. Consultation Audit Lifecycle (`/admin/audit-logs`)
![Audit Lifecycle](./screenshots/phase5/04_audit_logs_video_call_lifecycle.png)
