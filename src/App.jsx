import { Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import Dashboard from './pages/Dashboard'
import Patients from './pages/Patients'
import Profile from './pages/Profile'
import CarePlans from './pages/CarePlans'
import { Seniors, Doctors } from './pages/Directory'
import SeniorProfile from './pages/SeniorProfile'
import DoctorProfile from './pages/DoctorProfile'
import Stub from './pages/Stub'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/:role" element={<AppLayout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="seniors" element={<Seniors />} />
        <Route path="seniors/:id" element={<SeniorProfile />} />
        <Route path="doctors" element={<Doctors />} />
        <Route path="doctors/:id" element={<DoctorProfile />} />
        <Route path="patients" element={<Patients />} />
        <Route path="patients/:id" element={<Profile />} />
        <Route path="care-plans" element={<CarePlans />} />
        <Route path="*" element={<Stub />} />
      </Route>
    </Routes>
  )
}
