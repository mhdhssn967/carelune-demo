import { useState, useEffect, useRef } from 'react'
import { Video, VideoOff, Mic, MicOff, PhoneOff, MonitorUp, Users, ShieldCheck, MessageSquare, Send, Minimize2 } from 'lucide-react'
import { Avatar } from './ui'
import { useCallStore } from '../../store/useCallStore'
import { useAuthStore } from '../../store/useAuthStore'

export default function VideoCall() {
  const { user } = useAuthStore()
  const { callOpen, activeCall, sendCallMessage, minimizeCall, endCall } = useCallStore()

  const [mic, setMic] = useState(true)
  const [cam, setCam] = useState(true)
  const [share, setShare] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [msg, setMsg] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const [hasStream, setHasStream] = useState(false)
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  useEffect(() => {
    if (!callOpen) return
    setElapsed(0)
    const t = setInterval(() => setElapsed(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [callOpen, activeCall?.id])

  useEffect(() => {
    if (!callOpen || !cam) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(tr => tr.stop())
        streamRef.current = null
      }
      setHasStream(false)
      return
    }
    let cancelled = false
    navigator.mediaDevices
      ?.getUserMedia({ video: true, audio: false })
      .then(stream => {
        if (cancelled) {
          stream.getTracks().forEach(tr => tr.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) videoRef.current.srcObject = stream
        setHasStream(true)
      })
      .catch(() => {
        setHasStream(false)
      })
    return () => {
      cancelled = true
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(tr => tr.stop())
        streamRef.current = null
      }
    }
  }, [callOpen, cam])

  if (!callOpen || !activeCall) return null

  const participants = activeCall.participants || []
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0')
  const ss = String(elapsed % 60).padStart(2, '0')

  const submitMsg = e => {
    e.preventDefault()
    if (!msg.trim()) return
    sendCallMessage(msg, user)
    setMsg('')
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-[94vw] max-w-2xl rounded-3xl bg-[#202124] text-white shadow-2xl border border-white/10 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-[#17181b] border-b border-white/10">
        <div className="flex items-center gap-2 text-xs min-w-0">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span className="font-semibold truncate">Carelune Meet</span>
          <span className="text-[11px] bg-white/10 px-2 py-0.5 rounded-full font-mono text-white/80 truncate">
            {activeCall.roomCode}
          </span>
          <span className="text-[11px] text-emerald-300 font-mono">{mm}:{ss}</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-white/70">
          <span className="flex items-center gap-1"><Users size={13} /> {participants.length}</span>
          <button onClick={minimizeCall} title="Minimize window" className="p-1 hover:bg-white/10 rounded-full">
            <Minimize2 size={13} />
          </button>
        </div>
      </div>

      <div className={`grid ${chatOpen ? 'md:grid-cols-5' : 'grid-cols-1'}`}>
        <div className={`${chatOpen ? 'md:col-span-3' : ''} p-3 grid grid-cols-2 gap-2.5`}>
          {participants.map((p, idx) => {
            const isLocal = idx === 0
            return (
              <div key={idx} className="relative rounded-2xl bg-[#3c4043] h-32 flex flex-col items-center justify-center p-3 overflow-hidden">
                {isLocal && cam && hasStream ? (
                  <video ref={videoRef} autoPlay muted playsInline className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <>
                    <Avatar name={p.name} size={44} />
                    <div className="mt-2 text-xs font-medium truncate max-w-full">{p.name}</div>
                    <div className="text-[10px] text-white/60">{p.role}</div>
                  </>
                )}
                {p.monitoring && (
                  <span className="absolute top-2 left-2 bg-amber-500/20 text-amber-300 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                    <ShieldCheck size={10} /> Monitoring
                  </span>
                )}
                <span className="absolute bottom-2 right-2 w-6 h-6 rounded-full bg-black/40 grid place-items-center">
                  {isLocal && !mic ? <MicOff size={12} className="text-red-400" /> : <Mic size={12} className="text-white/80" />}
                </span>
              </div>
            )
          })}
        </div>

        {chatOpen && (
          <div className="md:col-span-2 bg-[#1b1c1f] border-l border-white/10 p-3 flex flex-col h-72">
            <div className="text-xs font-semibold mb-2 text-white/80">Live Clinical Call Log</div>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 text-xs">
              {(activeCall.messages || []).map((m, mi) => (
                <div key={mi} className="bg-white/5 rounded-xl px-2.5 py-1.5">
                  <div className="text-[10px] text-teal font-semibold">{m.sender}</div>
                  <div className="text-white/90 text-[11px]">{m.text}</div>
                </div>
              ))}
            </div>
            <form onSubmit={submitMsg} className="mt-2 flex gap-1.5">
              <input
                value={msg}
                onChange={e => setMsg(e.target.value)}
                placeholder="Add clinical call note…"
                className="flex-1 bg-[#2c2e33] rounded-full px-3 py-1.5 text-xs outline-none text-white"
              />
              <button type="submit" className="w-8 h-8 rounded-full bg-teal text-navy grid place-items-center shrink-0">
                <Send size={13} />
              </button>
            </form>
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-2.5 py-3 bg-[#17181b] border-t border-white/10">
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
          onClick={() => setChatOpen(!chatOpen)}
          title="Live clinical call log"
          className={`w-10 h-10 rounded-full grid place-items-center transition ${chatOpen ? 'bg-pink text-navy' : 'bg-[#3c4043] hover:bg-[#4a4e52]'}`}
        >
          <MessageSquare size={16} />
        </button>
        <button
          onClick={() => endCall(user)}
          title="End consultation"
          className="px-4 h-10 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center gap-1.5 text-xs font-semibold"
        >
          <PhoneOff size={16} /> End
        </button>
      </div>
    </div>
  )
}
