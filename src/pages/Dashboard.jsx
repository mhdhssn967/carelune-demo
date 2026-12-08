import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { ArrowUpRight, ClipboardCheck, Stethoscope, UserRoundCheck, CalendarCheck, HeartPulse, Lock, Unlock, Video } from 'lucide-react'
import { KpiCard, Avatar, Badge } from '../components/common/ui'
import { kpis, careSeries, distribution, alerts, activity, seniors, doctors, patients } from '../data/mock'
import { ROLES } from '../data/nav'

const box = { warn: 'border-amber-200 bg-amber-50/60 text-amber-700', err: 'border-red-200 bg-red-50/60 text-red-600', ok: 'border-teal bg-teal-light text-teal-700' }
const ai = [UserRoundCheck, ClipboardCheck, HeartPulse, Stethoscope, CalendarCheck]
const F = { D: 'Daily', W: 'Weekly', M: 'Monthly', Y: 'Yearly' }
const vit = ['Dec 1', 'Dec 2', 'Dec 3', 'Dec 4', 'Dec 5', 'Dec 6', 'Dec 7'].map((x, i) => ({ x, sys: 138 - i * 2 + (i % 2) * 3, glu: 128 - i * 3 + (i % 3) * 4, spo2: 94 + (i % 3) }))

export default function Dashboard() {
  const { role, startCall } = useOutletContext()
  const [f, setF] = useState('M')
  const [docPinOpen, setDocPinOpen] = useState(false)
  const [docPin, setDocPin] = useState('')
  const [docUnlocked, setDocUnlocked] = useState(false)
  const [docPinErr, setDocPinErr] = useState('')
  const [docTasks, setDocTasks] = useState([
    { id: 1, text: 'Measure blood pressure & oxygen saturation', done: true },
    { id: 2, text: 'Verify morning medication schedule', done: false },
    { id: 3, text: 'Post-surgical wound check & dressing', done: false },
  ])
  const [patStatus, setPatStatus] = useState('Active')
  const [patDiag, setPatDiag] = useState('Hip replacement recovery')
  const [patMeds, setPatMeds] = useState('Amlodipine 5mg, Metformin 500mg')
  const [patSaved, setPatSaved] = useState('')
  const user = ROLES[role]?.user

  if (role === 'senior') {
    const docs = (() => { try { return JSON.parse(localStorage.getItem('cl_doctors')) || doctors } catch { return doctors } })()
    const pats = (() => { try { return JSON.parse(localStorage.getItem('cl_patients')) || patients } catch { return patients } })()
    const myDocs = docs.filter(d => d.senior === user)
    const myPats = pats.filter(p => p.senior === user)
    const avail = myDocs.filter(d => d.status === 'Available').length
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <KpiCard i={0} label="My Operational Doctors" value={myDocs.length} note={`${avail} available`} icon="Stethoscope" />
          <KpiCard i={1} label="My Assigned Patients" value={myPats.length} note="Under your supervision" icon="Users" />
          <KpiCard i={2} label="Senior Lead" value={user.replace('Dr. ', '')} note="Assigned supervisor" icon="UserCog" />
        </div>
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="card p-5">
            <div className="flex justify-between items-center mb-4">
              <div className="font-semibold text-sm">Operational Doctors Under {user}</div>
              <Link to={`/${role}/doctors`} className="text-xs text-teal-700 hover:underline">View Directory</Link>
            </div>
            <div className="divide-y divide-line">
              {myDocs.map(d => (
                <Link key={d.id} to={`/${role}/doctors/${d.id}`} className="py-3 flex items-center gap-3 hover:bg-bg/50 rounded-xl px-2 -mx-2">
                  <Avatar name={d.name} />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{d.name}</div>
                    <div className="text-xs text-mute">{d.specialty} · {d.id}</div>
                  </div>
                  <Badge s={d.status === 'Available' ? 'Active' : 'Under Observation'} />
                </Link>
              ))}
            </div>
          </div>
          <div className="card p-5">
            <div className="flex justify-between items-center mb-4">
              <div className="font-semibold text-sm">Assigned Patients</div>
              <Link to={`/${role}/patients`} className="text-xs text-teal-700 hover:underline">View All</Link>
            </div>
            <div className="divide-y divide-line">
              {myPats.map(p => (
                <Link key={p.id} to={`/${role}/patients/${p.id}`} className="py-3 flex items-center gap-3 hover:bg-bg/50 rounded-xl px-2 -mx-2">
                  <Avatar name={p.name} />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{p.name}</div>
                    <div className="text-xs text-mute">{p.id} · Doctor: {p.doctor}</div>
                  </div>
                  <Badge s={p.status} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (role === 'doctor') {
    const myPatients = patients.filter(p => p.doctor === user)
    const active = myPatients.filter(p => p.status === 'Active').length
    const obs = myPatients.filter(p => p.status === 'Under Observation' || p.status === 'Critical Attention').length
    return (
      <div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-5">
          <KpiCard i={0} label="My Patients" value={myPatients.length} note="Assigned to you" icon="Users" />
          <KpiCard i={1} label="Active Care" value={active} note="Stable" icon="ListChecks" />
          <KpiCard i={2} label="Needs Attention" value={obs} note="Observation / Critical" icon="Stethoscope" />
        </div>
        <div className="card p-5">
          <div className="flex justify-between items-center mb-4">
            <div className="font-semibold text-sm">Patients Under {user}</div>
            <Link to={`/${role}/patients`} className="text-xs text-teal-700 hover:underline">View All</Link>
          </div>
          <div className="divide-y divide-line">
            {myPatients.map(p => (
              <Link key={p.id} to={`/${role}/patients/${p.id}`} className="py-3 flex items-center gap-3 hover:bg-bg/50 rounded-xl px-2 -mx-2">
                <Avatar name={p.name} />
                <div className="flex-1">
                  <div className="text-sm font-medium">{p.name}</div>
                  <div className="text-xs text-mute">{p.id} · Age {p.age} · Last visit: {p.last}</div>
                </div>
                <Badge s={p.status} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (role === 'patient') {
    const pats = (() => { try { return JSON.parse(localStorage.getItem('cl_patients')) || patients } catch { return patients } })()
    const me = pats.find(p => p.id === ROLES.patient.patientId) || pats[0]
    const unlockDoc = (e) => {
      e.preventDefault()
      if (docPin === '1234') {
        setDocUnlocked(true)
        setDocPinErr('')
      } else {
        setDocPinErr('Invalid PIN (Example: 1234)')
      }
    }
    const savePatChanges = (e) => {
      e.preventDefault()
      const updated = pats.map(p => p.id === me.id ? { ...p, status: patStatus } : p)
      localStorage.setItem('cl_patients', JSON.stringify(updated))
      setPatSaved('Changes saved')
      setTimeout(() => setPatSaved(''), 2500)
    }
    return (
      <div className="space-y-5">
        <div className="card p-5 flex items-center gap-4 flex-wrap">
          <Avatar name={me.name} size={56} />
          <div>
            <div className="font-bold text-lg">{me.name}</div>
            <div className="text-xs text-mute">{me.id} · {me.age} yrs · Last visit: {me.last}</div>
          </div>
          <div className="ml-auto"><Badge s={me.status} /></div>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div className="card p-5 space-y-2.5 text-sm">
            <div className="font-semibold mb-1">My Care Team</div>
            <div className="flex justify-between items-center py-1.5 border-t border-line">
              <span className="text-mute">Operational Doctor</span>
              <button
                onClick={() => setDocPinOpen(!docPinOpen)}
                className="font-medium text-teal-700 hover:underline flex items-center gap-1.5"
                title="Doctor: click to enter PIN, view tasks, update details & start video call"
              >
                {me.doctor} {docUnlocked ? <Unlock size={13} /> : <Lock size={13} />}
              </button>
            </div>
            <div className="flex justify-between py-1.5 border-t border-line"><span className="text-mute">Senior Doctor</span><span className="font-medium">{me.senior}</span></div>
            <div className="flex justify-between py-1.5 border-t border-line"><span className="text-mute">Care Plan</span><Link to={`/${role}/care-plans`} className="font-medium underline text-teal-700">View My Care Plan</Link></div>
          </div>
          <div className="card p-5 space-y-2.5 text-sm">
            <div className="font-semibold mb-1">Medical Summary</div>
            <div className="flex justify-between py-1.5 border-t border-line"><span className="text-mute">Diagnosis</span><span className="font-medium">{patDiag}</span></div>
            <div className="flex justify-between py-1.5 border-t border-line"><span className="text-mute">Medications</span><span className="font-medium">{patMeds}</span></div>
            <div className="flex justify-between py-1.5 border-t border-line"><span className="text-mute">Allergies</span><span className="font-medium">Penicillin</span></div>
          </div>
        </div>

        {(docPinOpen || docUnlocked) && (
          <div className="card p-5">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
              <div className="font-semibold text-sm flex items-center gap-2">
                Doctor Access · {me.doctor}
                {docUnlocked ? <Unlock size={14} className="text-teal-700" /> : <Lock size={14} className="text-mute" />}
              </div>
              {docUnlocked && (
                <button
                  onClick={() => startCall({ patient: me.name, doctor: me.doctor, senior: me.senior })}
                  className="bg-navy text-white rounded-full px-4 py-2 text-xs font-medium flex items-center gap-1.5"
                >
                  <Video size={14} /> Initiate Video Call
                </button>
              )}
            </div>

            {!docUnlocked ? (
              <form onSubmit={unlockDoc} className="max-w-sm space-y-2">
                <div className="text-xs text-mute">Enter Operational Doctor PIN <span className="font-medium">(Example: 1234)</span></div>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={docPin}
                    onChange={e => setDocPin(e.target.value)}
                    placeholder="Enter PIN (1234)"
                    className="border border-line rounded-xl px-3 py-2 text-sm flex-1 outline-none"
                    autoFocus
                  />
                  <button type="submit" className="bg-navy text-white rounded-xl px-4 py-2 text-xs font-medium">Unlock</button>
                </div>
                {docPinErr && <div className="text-xs text-red-500">{docPinErr}</div>}
              </form>
            ) : (
              <div className="space-y-4">
                <div className="divide-y divide-line">
                  {docTasks.map(t => (
                    <label key={t.id} className="flex items-center gap-3 py-2.5 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={t.done}
                        onChange={() => setDocTasks(docTasks.map(x => x.id === t.id ? { ...x, done: !x.done } : x))}
                        className="accent-[#91C9C3] w-4 h-4"
                      />
                      <span className={t.done ? 'line-through text-mute' : ''}>{t.text}</span>
                    </label>
                  ))}
                </div>
                <form onSubmit={savePatChanges} className="border-t border-line pt-4 space-y-3">
                  <div className="text-xs font-semibold">Update Patient Details (Example)</div>
                  <div className="grid md:grid-cols-3 gap-3">
                    <select value={patStatus} onChange={e => setPatStatus(e.target.value)} className="border border-line rounded-xl px-3 py-2 text-sm outline-none">
                      {['Active', 'Under Observation', 'Critical Attention', 'Discharged'].map(s => <option key={s}>{s}</option>)}
                    </select>
                    <input value={patDiag} onChange={e => setPatDiag(e.target.value)} placeholder="Diagnosis" className="border border-line rounded-xl px-3 py-2 text-sm outline-none" />
                    <input value={patMeds} onChange={e => setPatMeds(e.target.value)} placeholder="Medications" className="border border-line rounded-xl px-3 py-2 text-sm outline-none" />
                  </div>
                  <div className="flex items-center gap-3">
                    <button type="submit" className="bg-navy text-white rounded-xl px-4 py-2 text-xs font-medium">Save Changes</button>
                    {patSaved && <span className="text-xs text-teal-700 font-medium">{patSaved}</span>}
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-5">
          {[['Systolic BP (mmHg)', 'sys', '#DDAFC3'], ['Blood glucose (mg/dL)', 'glu', '#91C9C3'], ['Oxygen saturation (%)', 'spo2', '#202033']].map(([n, k, c]) => (
            <div key={k} className="card p-4">
              <div className="text-sm font-semibold mb-2">{n}</div>
              <ResponsiveContainer width="100%" height={140}>
                <LineChart data={vit}><XAxis dataKey="x" hide /><YAxis hide domain={['auto', 'auto']} /><Tooltip /><Line type="monotone" dataKey={k} stroke={c} strokeWidth={2.5} dot={false} /></LineChart>
              </ResponsiveContainer>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Super Admin: sees all seniors, doctors, and patients
  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-5 gap-3 mb-5">
        {kpis.map((k, i) => <KpiCard key={k[0]} i={i} label={k[0]} value={k[1]} note={k[2]} icon={k[3]} />)}
      </div>
      <div className="rounded-3xl bg-[#F3F3F5] p-4 sm:p-5 mb-5">
        <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-3">
          <div className="font-semibold text-sm">Patient Care Overview</div>
          <span className="text-xs text-mute flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-navy" />Care activities</span>
          <span className="text-xs text-mute flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-pink" />Patients</span>
          <div className="ml-auto flex gap-1.5">
            {Object.keys(F).map(k => (
              <button key={k} onClick={() => setF(k)} className={`w-8 h-8 rounded-full text-xs ${f === k ? 'bg-pink text-navy font-semibold' : 'text-mute'}`}>{k}</button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={careSeries[F[f]]}>
            <XAxis dataKey="x" tick={{ fontSize: 11, fill: '#92929E' }} axisLine={false} tickLine={false} />
            <YAxis hide /><Tooltip />
            <Area name="Patients Under Care" type="monotone" dataKey="patients" stroke="#DDAFC3" strokeWidth={2.5} fill="#DDAFC3" fillOpacity={.15} />
            <Area name="Completed Care Activities" type="monotone" dataKey="activities" stroke="#202033" strokeWidth={2.5} fill="#202033" fillOpacity={.04} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="grid lg:grid-cols-2 gap-5 mb-5">
        <div>
          <div className="flex justify-between mb-3 text-sm font-semibold">Care Operations & Alerts<span className="text-xs text-mute font-normal">View All</span></div>
          <div className="card p-4 space-y-2.5">{alerts.slice(0, 3).map(([t, a, b]) => <div key={a} className={`rounded-xl border px-4 py-2.5 ${box[t]}`}><div className="text-sm font-semibold">{a}</div><div className="text-xs opacity-80">{b}</div></div>)}</div>
        </div>
        <div>
          <div className="flex justify-between mb-3 text-sm font-semibold">System Activity<span className="text-xs text-mute font-normal">View Logs</span></div>
          <div className="rounded-3xl bg-[#F3F3F5] p-4 space-y-3.5">{activity.slice(0, 4).map(([n, a, t], i) => { const I = ai[i]; return <div key={a} className="flex items-center gap-3"><I size={17} className="text-navy/70" /><div className="flex-1"><div className="text-sm font-medium capitalize-first">{a}</div><div className="text-xs text-mute">By {n} · {t}</div></div><ArrowUpRight size={14} className="text-mute" /></div> })}</div>
        </div>
      </div>
      <div className="card p-5 flex items-center gap-6 flex-wrap">
        <div className="font-semibold text-sm w-full sm:w-auto">Patient Distribution ({seniors.length} Seniors · {doctors.length} Doctors)</div>
        <PieChart width={150} height={150}><Pie data={distribution} dataKey="value" innerRadius={45} outerRadius={68} paddingAngle={3}>{distribution.map(d => <Cell key={d.name} fill={d.c} />)}</Pie></PieChart>
        <div className="grid grid-cols-2 gap-x-8 gap-y-2">{distribution.map(d => <div key={d.name} className="flex items-center text-sm"><i className="w-2.5 h-2.5 rounded-full mr-2" style={{ background: d.c }} />{d.name}<b className="ml-3">{d.value}</b></div>)}</div>
      </div>
    </div>
  )
}
