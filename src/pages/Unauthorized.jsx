import { Link } from 'react-router-dom'
import { ShieldAlert, ArrowLeft } from 'lucide-react'
import { useAuthStore } from '../store/useAuthStore'
import { ROLES } from '../data/nav'

export default function Unauthorized() {
  const { user, role, logout } = useAuthStore()
  const home = role ? `/${role}/dashboard` : '/login'
  const roleLabel = role ? ROLES[role]?.label || role : 'Unauthenticated'

  return (
    <div className="min-h-screen bg-bg grid place-items-center p-4">
      <div className="card p-8 w-full max-w-md text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 grid place-items-center mx-auto">
          <ShieldAlert size={24} />
        </div>
        <div>
          <h1 className="text-lg font-bold">Access Restricted (403)</h1>
          <p className="text-xs text-mute mt-1 leading-relaxed">
            Your current account {user?.name ? <b>({user.name} · {roleLabel})</b> : null} does not have permission to access this route.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            to={home}
            className="bg-navy text-white rounded-full px-5 py-2.5 text-xs font-semibold flex items-center gap-1.5"
          >
            <ArrowLeft size={14} /> Go to My Workspace
          </Link>
          {user && (
            <button
              onClick={logout}
              className="border border-line rounded-full px-4 py-2.5 text-xs font-medium text-mute hover:text-ink"
            >
              Sign Out
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
