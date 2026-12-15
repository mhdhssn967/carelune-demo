import { useEffect } from 'react'
import { NavLink, Outlet, useNavigate, useParams, useLocation } from 'react-router-dom'
import { Search, Bell, HeartPulse, Video, LogOut, Cloud, Radio } from 'lucide-react'
import { ROLES } from '../data/nav'
import { Avatar } from '../components/common/ui'
import RightPanel from '../components/dashboard/RightPanel'
import VideoCall from '../components/common/VideoCall'
import { useAuthStore } from '../store/useAuthStore'
import { useCareStore } from '../store/useCareStore'
import { useCallStore } from '../store/useCallStore'

export default function AppLayout() {
  const { role } = useParams()
  const r = ROLES[role]
  const go = useNavigate()
  const seg = useLocation().pathname.split('/')[2]
  const { user, logout } = useAuthStore()
  const { initRealtimeSync, firestoreConnected } = useCareStore()
  const { initCallSync, startCall: launchRoom, joinAsMonitor, liveCalls, callOpen } = useCallStore()

  useEffect(() => {
    if (user) {
      initRealtimeSync()
      initCallSync()
    }
  }, [user, initRealtimeSync, initCallSync])

  if (!r) return null
  const displayName = user?.name || r.user
  const title = (r.nav.find(n => n[0] === seg) || r.nav[0])[1]

  const startCall = (info = null) => {
    launchRoom(info || { doctor: displayName }, user)
  }

  const handleLogout = async () => {
    await logout()
    go('/login', { replace: true })
  }

  // Filter live consultations that Senior or Super Admin can monitor in real time
  const monitorableCalls =
    role === 'admin'
      ? liveCalls
      : role === 'senior'
        ? liveCalls.filter(c => c.senior === displayName)
        : []

  return (
    <div className="min-h-screen overflow-x-hidden">
      <aside className="fixed bottom-3 left-3 right-3 h-14 sm:right-auto sm:top-3 sm:bottom-3 sm:w-16 sm:h-auto bg-navy rounded-full sm:rounded-[2rem] flex flex-row sm:flex-col items-center justify-around sm:justify-start px-3 sm:px-0 sm:py-4 gap-1.5 z-30 overflow-x-auto sm:overflow-y-auto shadow-lg">
        <span className="hidden sm:grid w-9 h-9 rounded-full bg-pink place-items-center text-navy mb-3 shrink-0">
          <HeartPulse size={18} />
        </span>
        {r.nav.map(([p, l, I]) => (
          <NavLink
            key={p}
            to={`/${role}/${p}`}
            title={l}
            className={({ isActive }) =>
              `w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full grid place-items-center transition ${
                isActive ? 'bg-pink text-navy' : 'text-white/60 hover:bg-white/10'
              }`
            }
          >
            <I size={18} />
          </NavLink>
        ))}
      </aside>
      <main className="px-3 pb-20 sm:pb-4 sm:pl-24 sm:pr-6 py-4">
        <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
          <div className="font-semibold text-sm sm:text-base sm:w-36 truncate">{title}</div>
          <div className="card rounded-full hidden sm:flex items-center gap-2 px-4 py-2.5 flex-1 max-w-md">
            <Search size={15} className="text-mute" />
            <input placeholder="Search for patients, reports, tasks…" className="outline-none text-sm w-full bg-transparent" />
          </div>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
            <span
              title={firestoreConnected ? 'Connected to Cloud Firestore (care-lune)' : 'Zustand persisted sync active'}
              className={`hidden lg:flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium ${
                firestoreConnected ? 'bg-teal-light text-teal-700' : 'bg-bg text-mute border border-line'
              }`}
            >
              <Cloud size={12} /> {firestoreConnected ? 'Firestore Live' : 'Local Sync'}
            </span>
            <button
              onClick={() => startCall({ doctor: displayName })}
              className="bg-navy text-white rounded-full p-2 sm:px-3.5 sm:py-2 text-xs font-medium flex items-center gap-1.5 hover:opacity-90"
              title="Open Video Call"
            >
              <Video size={14} /> <span className="hidden sm:inline">Video Call</span>
            </button>
            <button className="card rounded-full w-8 h-8 sm:w-9 sm:h-9 grid place-items-center" title="Notifications">
              <Bell size={15} />
            </button>
            <Avatar name={displayName} size={34} />
            <div className="leading-tight">
              <div className="text-xs sm:text-sm font-semibold truncate max-w-[96px] sm:max-w-none">{displayName}</div>
              <div className="text-[11px] text-teal-700 font-medium truncate max-w-[100px] sm:max-w-none">{r.label}</div>
            </div>
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="card rounded-full w-8 h-8 sm:w-9 sm:h-9 grid place-items-center text-mute hover:text-red-500 transition ml-0.5"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>

        {/* Real-Time Active Consultation Monitoring Banner for Senior & Super Admin */}
        {!callOpen && monitorableCalls.length > 0 && (
          <div className="mb-4 rounded-2xl bg-navy text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2.5 text-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <Radio size={15} className="text-teal" />
              <span>
                <b>Live Consultation Active:</b> {monitorableCalls[0].doctor} with <b>{monitorableCalls[0].patient}</b>{' '}
                <span className="text-white/60 font-mono">({monitorableCalls[0].roomCode})</span>
              </span>
            </div>
            <button
              onClick={() => joinAsMonitor(monitorableCalls[0], user)}
              className="bg-teal text-navy rounded-full px-4 py-1.5 text-xs font-semibold hover:opacity-95"
            >
              Join to Monitor
            </button>
          </div>
        )}

        <div className="flex gap-5 items-start">
          <div className="flex-1 min-w-0">
            <Outlet context={{ role, authUser: user, startCall }} />
          </div>
          {role === 'admin' && <RightPanel />}
        </div>
      </main>
      <VideoCall />
    </div>
  )
}
