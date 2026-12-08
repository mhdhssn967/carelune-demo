import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useParams, useLocation } from 'react-router-dom'
import { Search, Bell, HeartPulse, Video } from 'lucide-react'
import { ROLES } from '../data/nav'
import { Avatar } from '../components/common/ui'
import RightPanel from '../components/dashboard/RightPanel'
import VideoCall from '../components/common/VideoCall'

export default function AppLayout() {
  const { role } = useParams()
  const r = ROLES[role]
  const go = useNavigate()
  const seg = useLocation().pathname.split('/')[2]
  const [callOpen, setCallOpen] = useState(false)
  const [callInfo, setCallInfo] = useState(null)

  if (!r) return null
  const title = (r.nav.find(n => n[0] === seg) || r.nav[0])[1]

  const startCall = (info = null) => {
    setCallInfo(info)
    setCallOpen(true)
  }

  return (
    <div className="min-h-screen">
      <aside className="fixed bottom-3 left-3 right-3 h-14 sm:right-auto sm:top-3 sm:bottom-3 sm:w-16 sm:h-auto bg-navy rounded-full sm:rounded-[2rem] flex flex-row sm:flex-col items-center justify-around sm:justify-start px-3 sm:px-0 sm:py-4 gap-1.5 z-30 overflow-x-auto sm:overflow-y-auto shadow-lg">
        <span className="hidden sm:grid w-9 h-9 rounded-full bg-pink place-items-center text-navy mb-3 shrink-0"><HeartPulse size={18} /></span>
        {r.nav.map(([p, l, I]) => (
          <NavLink key={p} to={`/${role}/${p}`} title={l} className={({ isActive }) => `w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full grid place-items-center transition ${isActive ? 'bg-pink text-navy' : 'text-white/60 hover:bg-white/10'}`}>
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
          <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
            <button
              onClick={() => startCall({ doctor: r.user })}
              className="bg-navy text-white rounded-full p-2 sm:px-3.5 sm:py-2 text-xs font-medium flex items-center gap-1.5 hover:opacity-90"
              title="Open Video Call (Example)"
            >
              <Video size={14} /> <span className="hidden sm:inline">Video Call</span>
            </button>
            <button className="card rounded-full w-8 h-8 sm:w-10 sm:h-10 grid place-items-center"><Bell size={15} /></button>
            <Avatar name={r.user} size={34} />
            <div className="leading-tight">
              <div className="text-xs sm:text-sm font-semibold truncate max-w-[90px] sm:max-w-none">{r.user}</div>
              <select value={role} onChange={e => go(`/${e.target.value}/dashboard`)} title="Demo role switcher" className="text-[11px] sm:text-xs text-mute bg-transparent outline-none cursor-pointer -ml-1 max-w-[100px] sm:max-w-none">
                {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div className="flex gap-5 items-start">
          <div className="flex-1 min-w-0"><Outlet context={{ role, startCall }} /></div>
          {role === 'admin' && <RightPanel />}
        </div>
      </main>
      <VideoCall open={callOpen} onClose={() => setCallOpen(false)} callInfo={callInfo} />
    </div>
  )
}
