import { useState, useEffect } from 'react'
import { JitsiMeeting } from '@jitsi/react-sdk'
import { PhoneOff, Users, ShieldCheck, MessageSquare, Send, Minimize2 } from 'lucide-react'
import { useCallStore } from '../../store/useCallStore'
import { useAuthStore } from '../../store/useAuthStore'

export default function VideoCall() {
  const { user } = useAuthStore()
  const { callOpen, activeCall, sendCallMessage, minimizeCall, endCall } = useCallStore()

  const [chatOpen, setChatOpen] = useState(false)
  const [msg, setMsg] = useState('')
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (!callOpen) return
    setElapsed(0)
    const t = setInterval(() => setElapsed(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [callOpen, activeCall?.id])

  if (!callOpen || !activeCall) return null

  const participants = activeCall.participants || []
  const monitoringUsers = participants.filter(p => p.monitoring)
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0')
  const ss = String(elapsed % 60).padStart(2, '0')

  const submitMsg = e => {
    e.preventDefault()
    if (!msg.trim()) return
    sendCallMessage(msg, user)
    setMsg('')
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-[94vw] max-w-3xl rounded-3xl bg-[#202124] text-white shadow-2xl border border-white/10 overflow-hidden">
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
          {monitoringUsers.length > 0 && (
            <span className="hidden sm:flex items-center gap-1 bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full text-[10px]">
              <ShieldCheck size={11} /> {monitoringUsers.length} Monitoring
            </span>
          )}
          <span className="flex items-center gap-1"><Users size={13} /> {participants.length}</span>
          <button onClick={minimizeCall} title="Minimize window" className="p-1 hover:bg-white/10 rounded-full">
            <Minimize2 size={13} />
          </button>
        </div>
      </div>

      <div className={`grid ${chatOpen ? 'md:grid-cols-5' : 'grid-cols-1'}`}>
        <div className={`${chatOpen ? 'md:col-span-3' : ''} h-[380px] bg-[#111214]`}>
          <JitsiMeeting
            domain="meet.jit.si"
            roomName={activeCall.roomCode}
            configOverwrite={{
              startWithAudioMuted: false,
              startWithVideoMuted: false,
              prejoinPageEnabled: false,
              disableDeepLinking: true,
            }}
            interfaceConfigOverwrite={{
              DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
              SHOW_JITSI_WATERMARK: false,
            }}
            userInfo={{
              displayName: user?.name || activeCall.doctor || 'Carelune User',
              email: user?.email || '',
            }}
            onReadyToClose={() => endCall(user)}
            getIFrameRef={iframeRef => {
              iframeRef.style.height = '100%'
              iframeRef.style.width = '100%'
              iframeRef.style.border = '0'
            }}
          />
        </div>

        {chatOpen && (
          <div className="md:col-span-2 bg-[#1b1c1f] border-l border-white/10 p-3 flex flex-col h-[380px]">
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
          onClick={() => setChatOpen(!chatOpen)}
          title="Live clinical call log"
          className={`px-4 h-9 rounded-full flex items-center gap-1.5 text-xs font-medium transition ${chatOpen ? 'bg-pink text-navy' : 'bg-[#3c4043] hover:bg-[#4a4e52] text-white'}`}
        >
          <MessageSquare size={15} /> Clinical Log
        </button>
        <button
          onClick={() => endCall(user)}
          title="End consultation"
          className="px-4 h-9 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center gap-1.5 text-xs font-semibold"
        >
          <PhoneOff size={15} /> End Call
        </button>
      </div>
    </div>
  )
}
