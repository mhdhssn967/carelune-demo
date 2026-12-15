import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import Dashboard from './pages/Dashboard'
import Patients from './pages/Patients'
import Profile from './pages/Profile'
import CarePlans from './pages/CarePlans'
import { Seniors, Doctors } from './pages/Directory'
import SeniorProfile from './pages/SeniorProfile'
import DoctorProfile from './pages/DoctorProfile'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import Unauthorized from './pages/Unauthorized'
import AdminSecurity from './pages/AdminSecurity'
import Stub from './pages/Stub'
import { RequireAuth, RequireRole, RoleNamespaceGuard } from './components/auth/Guards'
import { useAuthStore } from './store/useAuthStore'

function RootRedirect() {
  const { user, role, loading } = useAuthStore()
  if (loading) return null
  return <Navigate to={user && role ? `/${role}/dashboard` : '/login'} replace />
}

export default function App() {
  const initAuthListener = useAuthStore(s => s.initAuthListener)

  useEffect(() => {
    initAuthListener()
  }, [initAuthListener])

  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      <Route
        path="/:role"
        element={
          <RequireAuth>
            <RoleNamespaceGuard>
              <AppLayout />
            </RoleNamespaceGuard>
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route
          path="seniors"
          element={
            <RequireRole allowed={['admin']}>
              <Seniors />
            </RequireRole>
          }
        />
        <Route
          path="seniors/:id"
          element={
            <RequireRole allowed={['admin']}>
              <SeniorProfile />
            </RequireRole>
          }
        />
        <Route
          path="doctors"
          element={
            <RequireRole allowed={['admin', 'senior']}>
              <Doctors />
            </RequireRole>
          }
        />
        <Route
          path="doctors/:id"
          element={
            <RequireRole allowed={['admin', 'senior']}>
              <DoctorProfile />
            </RequireRole>
          }
        />
        <Route
          path="patients"
          element={
            <RequireRole allowed={['admin', 'senior', 'doctor']}>
              <Patients />
            </RequireRole>
          }
        />
        <Route
          path="patients/:id"
          element={
            <RequireRole allowed={['admin', 'senior', 'doctor']}>
              <Profile />
            </RequireRole>
          }
        />
        <Route
          path="care-plans"
          element={
            <RequireRole allowed={['admin', 'doctor', 'patient']}>
              <CarePlans />
            </RequireRole>
          }
        />
        <Route
          path="audit-logs"
          element={
            <RequireRole allowed={['admin']}>
              <AdminSecurity />
            </RequireRole>
          }
        />
        <Route path="*" element={<Stub />} />
      </Route>
    </Routes>
  )
}
