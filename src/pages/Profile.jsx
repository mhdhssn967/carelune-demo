import { useState } from 'react'
import { useParams, Link, useOutletContext } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { ArrowLeft, Lock, Unlock, Video } from 'lucide-react'
import { patients } from '../data/mock'
import { Avatar, Badge } from '../components/common/ui'

const d = ['Dec 1', 'Dec 2', 'Dec 3', 'Dec 4', 'Dec 5', 'Dec 6', 'Dec 7']
const vit = d.map((x, i) => ({ x, sys: 138 - i * 2 + (i % 2) * 3, glu: 128 - i * 3 + (i % 3) * 4, spo2: 94 + (i % 3) }))
const TABS = ['Overview', 'Doctor Tasks', 'Care Plan', 'Vitals', 'Visits', 'Documents']

const EXAMPLE_TASKS = [
  { id: 1, text: 'Measure blood pressure & oxygen saturation', done: true },
  { id: 2, text: 'Verify morning medication schedule', done: false },
  { id: 3, text: 'Post-surgical wound check & dressing', done: false },
  { id: 4, text: 'Record physiotherapy range-of-motion notes', done: false },
]

export default function Profile() {
  const { id } = useParams()
  const { role, startCall } = useOutletContext()
  const [t, setT] = useState('Overview')
  const [pinOpen, setPinOpen] = useState(false)
  const [pin, setPin] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [pinErr, setPinErr] = useState('')
  const [tasks, setTasks] = useState(EXAMPLE_TASKS)

  const [list, setList] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cl_patients')) || patients } catch { return patients }
  })
  const p = list.find(x => x.id === id)
  const [notes, setNotes] = useState('Vitals stable, wound healing well.')
  const [diag, setDiag] = useState('Hip replacement recovery')
  const [meds, setMeds] = useState('Amlodipine 5mg, Metformin 500mg')
  const [status, setStatus] = useState(p?.status || 'Active')
  const [savedMsg, setSavedMsg] = useState('')
  if (!p) return <div className="card p-10 text-center text-mute">Patient not found.</div>

  const Row = ({ k, v }) => (
    <div className="flex justify-between py-2.5 border-t border-line text-sm first:border-0">
      <span className="text-mute">{k}</span>
      <span className="font-medium text-right">{v}</span>
    </div>
  )

  const unlockTasks = (e) => {
    e.preventDefault()
    if (pin === '1234') {
      setUnlocked(true)
      setPinErr('')
    } else {
      setPinErr('Invalid PIN (Example PIN: 1234)')
    }
  }

  const toggleTask = (tid) => {
    setTasks(tasks.map(x => x.id === tid ? { ...x, done: !x.done } : x))
  }

  const saveChanges = (e) => {
    e.preventDefault()
    const updated = list.map(x => x.id === p.id ? { ...x, status } : x)
    setList(updated)
    localStorage.setItem('cl_patients', JSON.stringify(updated))
    setSavedMsg('Changes saved')
    setTimeout(() => setSavedMsg(''), 2500)
  }

  return (
    <div>
      <Link to={`/${role}/patients`} className="text-xs text-mute flex items-center gap-1 mb-3"><ArrowLeft size={13} />Patients</Link>
      <div className="card p-5 flex items-center gap-4 mb-5 flex-wrap">
        <Avatar name={p.name} size={56} />
        <div>
          <div className="font-bold text-lg">{p.name}</div>
          <div className="text-xs text-mute">{p.id} · {p.age} yrs</div>
        </div>
        <div className="ml-auto flex items-center gap-2.5">
          <button
            onClick={() => startCall({ patient: p.name, doctor: p.doctor, senior: p.senior })}
            className="bg-navy text-white rounded-full px-4 py-2 text-xs font-medium flex items-center gap-1.5 hover:opacity-90"
            title="Starts example Google Meet call with Senior & Super Admin monitoring"
          >
            <Video size={14} /> Initiate Video Call
          </button>
          <Badge s={p.status} />
        </div>
      </div>

      <div className="flex gap-1 mb-5 overflow-x-auto">
        {TABS.map(x => (
          <button key={x} onClick={() => setT(x)} className={`px-4 py-2 rounded-full text-sm whitespace-nowrap ${t === x ? 'bg-pink text-navy font-semibold' : 'text-mute'}`}>{x}</button>
        ))}
      </div>

      {t === 'Overview' && (
        <div className="grid md:grid-cols-2 gap-5">
          <div className="card p-5">
            <Row k="Senior" v={p.senior} />
            <Row k="Operational Doctor" v={p.doctor} />
            <Row k="Last visit" v={p.last} />
            <Row k="Care category" v="Post-surgical recovery" />
          </div>
          <div className="card p-5">
            <Row k="Diagnosis" v={diag} />
            <Row k="Conditions" v="Hypertension, Type 2 diabetes" />
            <Row k="Allergies" v="Penicillin" />
            <Row k="Medications" v={meds} />
          </div>
        </div>
      )}

      {t === 'Doctor Tasks' && (
        <div className="card p-5">
          <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
            <button
              onClick={() => setPinOpen(true)}
              className="flex items-center gap-3 text-left hover:bg-bg/60 p-2 -m-2 rounded-xl transition"
            >
              <Avatar name={p.doctor} />
              <div>
                <div className="text-sm font-semibold flex items-center gap-1.5">
                  {p.doctor}
                  {unlocked ? <Unlock size={13} className="text-teal-700" /> : <Lock size={13} className="text-mute" />}
                </div>
                <div className="text-xs text-mute">
                  {unlocked ? `Unlocked tasks for ${p.name} (Example)` : 'Click to enter PIN and view your tasks for this patient'}
                </div>
              </div>
            </button>
            <button
              onClick={() => startCall({ patient: p.name, doctor: p.doctor, senior: p.senior })}
              className="bg-pink text-navy rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5"
            >
              <Video size={14} /> Start Monitored Call
            </button>
          </div>

          {!unlocked ? (
            pinOpen ? (
              <form onSubmit={unlockTasks} className="mt-3 p-4 rounded-2xl bg-bg/60 max-w-sm space-y-2.5">
                <div className="text-xs font-medium">Enter Operational Doctor PIN <span className="text-mute">(Example: 1234)</span></div>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={pin}
                    onChange={e => setPin(e.target.value)}
                    placeholder="Enter PIN (1234)"
                    className="border border-line rounded-xl px-3 py-2 text-sm flex-1 bg-white outline-none"
                    autoFocus
                  />
                  <button type="submit" className="bg-navy text-white rounded-xl px-4 py-2 text-xs font-medium">Unlock</button>
                </div>
                {pinErr && <div className="text-xs text-red-500">{pinErr}</div>}
              </form>
            ) : (
              <div className="py-6 text-center text-xs text-mute">
                Click on <b>{p.doctor}</b> above to enter your PIN and view your tasks for {p.name}.
              </div>
            )
          ) : (
            <div className="space-y-5 mt-2">
              <div className="divide-y divide-line">
                {tasks.map(task => (
                  <label key={task.id} className="flex items-center gap-3 py-3 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() => toggleTask(task.id)}
                      className="accent-[#91C9C3] w-4 h-4"
                    />
                    <span className={task.done ? 'line-through text-mute' : ''}>{task.text}</span>
                  </label>
                ))}
              </div>

              <form onSubmit={saveChanges} className="border-t border-line pt-4 space-y-3">
                <div className="text-sm font-semibold">Update Patient Details (Example)</div>
                <div className="grid md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-mute block mb-1">Status</label>
                    <select value={status} onChange={e => setStatus(e.target.value)} className="w-full border border-line rounded-xl px-3 py-2 text-sm outline-none">
                      {['Active', 'Under Observation', 'Critical Attention', 'Discharged'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-mute block mb-1">Diagnosis</label>
                    <input value={diag} onChange={e => setDiag(e.target.value)} className="w-full border border-line rounded-xl px-3 py-2 text-sm outline-none" />
                  </div>
                  <div>
                    <label className="text-xs text-mute block mb-1">Medications</label>
                    <input value={meds} onChange={e => setMeds(e.target.value)} className="w-full border border-line rounded-xl px-3 py-2 text-sm outline-none" />
                  </div>
                  <div>
                    <label className="text-xs text-mute block mb-1">Doctor Notes</label>
                    <input value={notes} onChange={e => setNotes(e.target.value)} className="w-full border border-line rounded-xl px-3 py-2 text-sm outline-none" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button type="submit" className="bg-navy text-white rounded-xl px-4 py-2 text-xs font-medium">Save Changes</button>
                  {savedMsg && <span className="text-xs text-teal-700 font-medium">{savedMsg}</span>}
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {t === 'Care Plan' && <div className="card p-5 text-sm">Active plan: <b>Post-Surgical Recovery</b> — manage it in <Link className="underline" to={`/${role}/care-plans`}>Care Plans</Link>.</div>}
      {t === 'Vitals' && (
        <div className="grid md:grid-cols-3 gap-5">
          {[['Systolic BP (mmHg)', 'sys', '#DDAFC3'], ['Blood glucose (mg/dL)', 'glu', '#91C9C3'], ['Oxygen saturation (%)', 'spo2', '#202033']].map(([n, k, c]) => (
            <div key={k} className="card p-4">
              <div className="text-sm font-semibold mb-2">{n}</div>
              <ResponsiveContainer width="100%" height={150}><LineChart data={vit}><XAxis dataKey="x" hide /><YAxis hide domain={['auto', 'auto']} /><Tooltip /><Line type="monotone" dataKey={k} stroke={c} strokeWidth={2.5} dot={false} /></LineChart></ResponsiveContainer>
            </div>
          ))}
        </div>
      )}
      {t === 'Visits' && <div className="card p-5 space-y-3 text-sm">{[['Dec 6', 'Post-surgical check', 'Vitals stable, wound healing well'], ['Dec 3', 'Physiotherapy', 'Walked 40m with support'], ['Nov 30', 'Medication review', 'No adverse reactions']].map(v => <div key={v[0]} className="flex gap-4"><span className="text-mute w-14">{v[0]}</span><div><b>{v[1]}</b><div className="text-xs text-mute">{v[2]}</div></div></div>)}</div>}
      {t === 'Documents' && <div className="card p-5 space-y-2 text-sm">{['Discharge summary.pdf', 'Lab results – Nov 2026.pdf', 'Physiotherapy plan.pdf'].map(f => <div key={f} className="border border-line rounded-xl px-4 py-2.5">{f}</div>)}</div>}
    </div>
  )
}
