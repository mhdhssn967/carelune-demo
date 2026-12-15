import { Navigate, useLocation, useParams } from 'react-router-dom'
import { HeartPulse } from 'lucide-react'
import { useAuthStore } from '../../store/useAuthStore'

export function RequireAuth({ children }) {
  const { user, loading } = useAuthStore()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-bg">
        <div className="flex flex-col items-center gap-3">
          <span className="w-12 h-12 rounded-full bg-pink grid place-items-center text-navy animate-pulse">
            <HeartPulse size={22} />
          </span>
          <div className="text-xs text-mute font-medium">Verifying Carelune session…</div>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}

export function RequireRole({ allowed, children }) {
  const { role, loading } = useAuthStore()
  if (loading) return null
  if (!role || (allowed && !allowed.includes(role))) {
    return <Navigate to="/unauthorized" replace />
  }
  return children
}

export function RoleNamespaceGuard({ children }) {
  const { role: urlRole } = useParams()
  const { role: authRole, loading } = useAuthStore()
  if (loading) return null
  if (!authRole) return <Navigate to="/login" replace />
  if (urlRole !== authRole) {
    return <Navigate to="/unauthorized" replace />
  }
  return children
}
