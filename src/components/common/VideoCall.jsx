import { useState } from 'react'
import { Video, VideoOff, Mic, MicOff, PhoneOff, MonitorUp, Users, ShieldCheck } from 'lucide-react'
import { Avatar } from './ui'

export default function VideoCall({ open, onClose, callInfo }) {
  const [mic, setMic] = useState(true)
  const [cam, setCam] = useState(true)
  const [share, setShare] = useState(false)

  if (!open) return null

  const participants = callInfo?.participants || [
    { name: callInfo?.doctor || 'Dr. Rahul Menon', role: 'Operational Doctor', monitoring: false },
    { name: callInfo?.patient || 'John Mathew', role: 'Patient', monitoring: false },
    { name: callInfo?.senior || 'Dr. Michael Thomas', role: 'Senior Doctor', monitoring: true },
    { name: 'Dr. Sarah Wilson', role: 'Super Admin', monitoring: true },
  ]

  return (
    <div className="fixed bottom-4 right-4 z-50 w-[92vw] max-w-2xl rounded-3xl bg-[#202124] text-white shadow-2xl border border-white/10 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-[#17181b] border-b border-white/10">
        <div className="flex items-center gap-2 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold">Carelune Meet (Example)</span>
          {callInfo?.patient && <span className="text-white/60">· {callInfo.patient}</span>}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-white/70">
          <Users size={13} /> {participants.length}
        </div>
      </div>

      <div className="p-3 grid grid-cols-2 gap-2.5">
        {participants.map((p, idx) => (
          <div key={idx} className="relative rounded-2xl bg-[#3c4043] h-32 flex flex-col items-center justify-center p-3 overflow-hidden">
            <Avatar name={p.name} size={44} />
            <div className="mt-2 text-xs font-medium truncate max-w-full">{p.name}</div>
            <div className="text-[10px] text-white/60">{p.role}</div>
            {p.monitoring && (
              <span className="absolute top-2 left-2 bg-amber-500/20 text-amber-300 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck size={10} /> Monitoring
              </span>
            )}
            <span className="absolute bottom-2 right-2 w-6 h-6 rounded-full bg-black/40 grid place-items-center">
              {idx === 0 && !mic ? <MicOff size={12} className="text-red-400" /> : <Mic size={12} className="text-white/80" />}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-center gap-3 py-3 bg-[#17181b] border-t border-white/10">
        <button
          onClick={() => setMic(!mic)}
          title={mic ? 'Mute' : 'Unmute'}
          className={`w-10 h-10 rounded-full grid place-items-center transition ${mic ? 'bg-[#3c4043] hover:bg-[#4a4e52]' : 'bg-red-500 text-white'}`}
        >
          {mic ? <Mic size={17} /> : <MicOff size={17} />}
        </button>
        <button
          onClick={() => setCam(!cam)}
          title={cam ? 'Turn off camera' : 'Turn on camera'}
          className={`w-10 h-10 rounded-full grid place-items-center transition ${cam ? 'bg-[#3c4043] hover:bg-[#4a4e52]' : 'bg-red-500 text-white'}`}
        >
          {cam ? <Video size={17} /> : <VideoOff size={17} />}
        </button>
        <button
          onClick={() => setShare(!share)}
          title="Present screen"
          className={`w-10 h-10 rounded-full grid place-items-center transition ${share ? 'bg-teal text-navy' : 'bg-[#3c4043] hover:bg-[#4a4e52]'}`}
        >
          <MonitorUp size={17} />
        </button>
        <button
          onClick={onClose}
          title="Leave call"
          className="px-4 h-10 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center gap-1.5 text-xs font-semibold"
        >
          <PhoneOff size={16} /> End
        </button>
      </div>
    </div>
  )
}
