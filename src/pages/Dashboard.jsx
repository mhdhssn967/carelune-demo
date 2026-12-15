import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { ArrowUpRight, ClipboardCheck, Stethoscope, UserRoundCheck, CalendarCheck, HeartPulse, Lock, Unlock, Video, ShieldCheck, X } from 'lucide-react'
import { KpiCard, Avatar, Badge } from '../components/common/ui'
import { careSeries, alerts } from '../data/mock'
import { ROLES } from '../data/nav'
import { useCareStore } from '../store/useCareStore'

const box = { warn: 'border-amber-200 bg-amber-50/60 text-amber-700', err: 'border-red-200 bg-red-50/60 text-red-600', ok: 'border-teal bg-teal-light text-teal-700' }
const ai = [UserRoundCheck, ClipboardCheck, HeartPulse, Stethoscope, CalendarCheck]
const F = { D: 'Daily', W: 'Weekly', M: 'Monthly', Y: 'Yearly' }
const vit = ['Dec 1', 'Dec 2', 'Dec 3', 'Dec 4', 'Dec 5', 'Dec 6', 'Dec 7'].map((x, i) => ({ x, sys: 138 - i * 2 + (i % 2) * 3, glu: 128 - i * 3 + (i % 3) * 4, spo2: 94 + (i % 3) }))

export default function Dashboard() {
  const { role, authUser, startCall } = useOutletContext()
  const {
    seniors,
    doctors,
    patients,
    carePlans,
    auditLogs,
    staffPinSession,
    verifyStaffPinForPatient,
    lockStaffPinSession,
    updatePatient,
    updateCarePlan,
  } = useCareStore()

  const [f, setF] = useState('M')
  const [docPinOpen, setDocPinOpen] = useState(false)
  const [docPin, setDocPin] = useState('')
  const [docPinErr, setDocPinErr] = useState('')
  const [patStatus, setPatStatus] = useState('')
  const [patDiag, setPatDiag] = useState('')
  const [patMeds, setPatMeds] = useState('')
  const [patSaved, setPatSaved] = useState('')

  const user = authUser?.name || ROLES[role]?.user

  if (role === 'senior') {
    const myDocs = doctors.filter(d => d.senior === user)
    const myPats = patients.filter(p => p.senior === user)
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
              {!myDocs.length && <div className="py-6 text-center text-xs text-mute">No doctors assigned yet.</div>}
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
              {!myPats.length && <div className="py-6 text-center text-xs text-mute">No patients assigned yet.</div>}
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
            {!myPatients.length && <div className="py-6 text-center text-xs text-mute">No patients assigned yet.</div>}
          </div>
        </div>
      </div>
    )
  }

  if (role === 'patient') {
    const targetPatId = authUser?.patientId || ROLES.patient.patientId
    const me = patients.find(p => p.id === targetPatId || p.name === user) || patients[0]
    const myPlan = carePlans.find(cp => cp.patientId === me.id || cp.patient === me.name)
    const docUnlocked =
      staffPinSession &&
      staffPinSession.patientId === me.id &&
      staffPinSession.doctorName === me.doctor &&
      staffPinSession.expiresAt > Date.now()

    const curStatus = patStatus || me.status
    const curDiag = patDiag || me.diagnosis || 'Hip replacement recovery'
    const curMeds = patMeds || me.medications || 'Amlodipine 5mg, Metformin 500mg'

    const unlockDoc = async e => {
      e.preventDefault()
      setDocPinErr('')
      const res = await verifyStaffPinForPatient({
        doctorName: me.doctor,
        patientId: me.id,
        rawPin: docPin,
      })
      if (res.ok) {
        setDocPin('')
        setDocPinOpen(false)
        setPatStatus(me.status)
        setPatDiag(me.diagnosis || 'Hip replacement recovery')
        setPatMeds(me.medications || 'Amlodipine 5mg, Metformin 500mg')
      } else {
        setDocPinErr(res.error)
      }
    }

    const savePatChanges = e => {
      e.preventDefault()
      updatePatient(
        me.id,
        { status: curStatus, diagnosis: curDiag, medications: curMeds, last: 'Today' },
        { name: me.doctor, role: 'doctor' }
      )
      setPatSaved('Synced to Cloud Firestore & Audit Log')
      setTimeout(() => setPatSaved(''), 3000)
    }

    const togglePlanItem = (taskIdx, itemIdx) => {
      if (!myPlan) return
      updateCarePlan(
        myPlan.id,
        pl => ({
          ...pl,
          tasks: pl.tasks.map((t, ti) =>
            ti === taskIdx
              ? { ...t, items: t.items.map((it, ii) => (ii === itemIdx ? { ...it, done: !it.done } : it)) }
              : t
          ),
        }),
        true,
        { name: me.doctor, role: 'doctor' }
      )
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
            <div className="flex justify-between items-center py-1.5 border-t border-line gap-2">
              <span className="text-mute">Operational Doctor</span>
              <div className="flex items-center gap-2">
                <span className="font-medium">{me.doctor}</span>
                {!docUnlocked && (
                  <button
                    onClick={() => { setDocPinErr(''); setDocPinOpen(true) }}
                    className="bg-navy text-white rounded-full px-3 py-1 text-[11px] font-semibold flex items-center gap-1 hover:opacity-90"
                  >
                    <Lock size={11} /> OP Doc Login
                  </button>
                )}
              </div>
            </div>
            <div className="flex justify-between py-1.5 border-t border-line"><span className="text-mute">Senior Doctor</span><span className="font-medium">{me.senior}</span></div>
            <div className="flex justify-between py-1.5 border-t border-line"><span className="text-mute">Care Plan</span><Link to={`/${role}/care-plans`} className="font-medium underline text-teal-700">View My Care Plan</Link></div>
          </div>
          <div className="card p-5 space-y-2.5 text-sm">
            <div className="font-semibold mb-1">Medical Summary</div>
            <div className="flex justify-between py-1.5 border-t border-line"><span className="text-mute">Diagnosis</span><span className="font-medium">{me.diagnosis || 'Hip replacement recovery'}</span></div>
            <div className="flex justify-between py-1.5 border-t border-line"><span className="text-mute">Medications</span><span className="font-medium">{me.medications || 'Amlodipine 5mg, Metformin 500mg'}</span></div>
            <div className="flex justify-between py-1.5 border-t border-line"><span className="text-mute">Allergies</span><span className="font-medium">{me.allergies || 'Penicillin'}</span></div>
          </div>
        </div>

        {docUnlocked && (
          <div className="card p-5 border-teal/50">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
              <div>
                <div className="font-semibold text-sm flex items-center gap-2">
                  Scoped Operational Staff Session · {me.doctor}
                  <Unlock size={14} className="text-teal-700" />
                </div>
                <div className="text-[11px] text-teal-700 flex items-center gap-1 mt-0.5">
                  <ShieldCheck size={12} /> Verified SHA-256 PIN · Token {staffPinSession.token} · Audited
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => startCall({ patient: me.name, patientId: me.id, doctor: me.doctor, senior: me.senior })}
                  className="bg-navy text-white rounded-full px-4 py-2 text-xs font-medium flex items-center gap-1.5"
                >
                  <Video size={14} /> Initiate Monitored Call
                </button>
                <button
                  onClick={() => { lockStaffPinSession(); setDocPinOpen(false) }}
                  className="border border-line rounded-full px-3 py-2 text-xs text-mute hover:text-ink"
                >
                  Lock Session
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {myPlan?.tasks?.length ? (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-mute">Assigned Care Plan Checklists ({myPlan.name})</div>
                  {myPlan.tasks.map((t, ti) => (
                    <div key={t.id || ti} className="rounded-xl bg-bg/60 p-3">
                      <div className="text-xs font-semibold">{t.title} {t.params ? <span className="text-teal-700 font-normal">· {t.params}</span> : null}</div>
                      <div className="mt-1.5 space-y-1">
                        {t.items.map((it, ii) => (
                          <label key={ii} className="flex items-center gap-2.5 text-xs cursor-pointer py-0.5">
                            <input
                              type="checkbox"
                              checked={it.done}
                              onChange={() => togglePlanItem(ti, ii)}
                              className="accent-[#91C9C3] w-3.5 h-3.5"
                            />
                            <span className={it.done ? 'line-through text-mute' : ''}>{it.t}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              <form onSubmit={savePatChanges} className="border-t border-line pt-4 space-y-3">
                <div className="text-xs font-semibold">Update Clinical Summary</div>
                <div className="grid md:grid-cols-3 gap-3">
                  <select value={curStatus} onChange={e => setPatStatus(e.target.value)} className="border border-line rounded-xl px-3 py-2 text-sm outline-none">
                    {['Active', 'Under Observation', 'Critical Attention', 'Discharged'].map(s => <option key={s}>{s}</option>)}
                  </select>
                  <input value={curDiag} onChange={e => setPatDiag(e.target.value)} placeholder="Diagnosis" className="border border-line rounded-xl px-3 py-2 text-sm outline-none" />
                  <input value={curMeds} onChange={e => setPatMeds(e.target.value)} placeholder="Medications" className="border border-line rounded-xl px-3 py-2 text-sm outline-none" />
                </div>
                <div className="flex items-center gap-3">
                  <button type="submit" className="bg-navy text-white rounded-full px-4 py-2 text-xs font-semibold">Save Changes</button>
                  {patSaved && <span className="text-xs text-teal-700 font-medium">{patSaved}</span>}
                </div>
              </form>
            </div>
          </div>
        )}

        {docPinOpen && !docUnlocked && (
          <div className="fixed inset-0 bg-navy/40 grid place-items-center z-40 p-4">
            <form onSubmit={unlockDoc} className="card p-6 w-full max-w-sm space-y-3.5">
              <div className="flex justify-between items-center font-semibold text-sm">
                <span className="flex items-center gap-2"><Lock size={15} className="text-teal-700" /> OP Doc Login · {me.doctor}</span>
                <button type="button" onClick={() => setDocPinOpen(false)}><X size={18} /></button>
              </div>
              <p className="text-xs text-mute">
                Enter <b>{me.doctor}</b>'s operational staff PIN <span className="font-medium">(Default: 1234)</span> to unlock a 20-minute scoped clinical session.
              </p>
              <input
                type="password"
                value={docPin}
                onChange={e => setDocPin(e.target.value)}
                placeholder="Enter 4–6 digit PIN"
                className="w-full border border-line rounded-xl px-3.5 py-2.5 text-sm outline-none"
                autoFocus
              />
              {docPinErr && <div className="text-xs text-red-500">{docPinErr}</div>}
              <button type="submit" className="w-full bg-navy text-white rounded-full py-2.5 text-xs font-semibold">
                Verify PIN & Unlock
              </button>
            </form>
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

  // Super Admin Dashboard — computed live from Cloud Firestore / Zustand store
  const distCounts = [
    { name: 'Active', value: patients.filter(p => p.status === 'Active').length, c: '#91C9C3' },
    { name: 'Under Observation', value: patients.filter(p => p.status === 'Under Observation').length, c: '#DDAFC3' },
    { name: 'Critical Attention', value: patients.filter(p => p.status === 'Critical Attention').length, c: '#E8A0A0' },
    { name: 'Discharged', value: patients.filter(p => p.status === 'Discharged').length, c: '#D4D4DE' },
  ]
  const allTasks = carePlans.flatMap(cp => cp.tasks || [])
  const pendingTasks = allTasks.filter(t => t.status !== 'Completed').length
  const availDocs = doctors.filter(d => d.status === 'Available').length

  const liveKpis = [
    ['Total Patients', patients.length, `${distCounts[0].value} active`, 'Users'],
    ['Senior Professionals', seniors.length, 'Supervising leads', 'UserCog'],
    ['Operational Doctors', doctors.length, `${availDocs} available`, 'Stethoscope'],
    ['Active Care Plans', carePlans.length, 'Firestore synced', 'Home'],
    ['Pending Care Tasks', pendingTasks, 'Across plans', 'ListChecks'],
  ]

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-5 gap-3 mb-5">
        {liveKpis.map((k, i) => <KpiCard key={k[0]} i={i} label={k[0]} value={k[1]} note={k[2]} icon={k[3]} />)}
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
        <div className="min-w-0">
          <div className="flex justify-between mb-3 text-sm font-semibold">Care Operations & Alerts<span className="text-xs text-mute font-normal">Live Feed</span></div>
          <div className="card p-4 space-y-2.5">{alerts.slice(0, 3).map(([t, a, b]) => <div key={a} className={`rounded-xl border px-4 py-2.5 ${box[t]}`}><div className="text-sm font-semibold">{a}</div><div className="text-xs opacity-80">{b}</div></div>)}</div>
        </div>
        <div className="min-w-0">
          <div className="flex justify-between mb-3 text-sm font-semibold">
            Recent RBAC & Clinical Audit Trail
            <Link to="/admin/audit-logs" className="text-xs text-teal-700 font-normal hover:underline">View Audit Logs</Link>
          </div>
          <div className="rounded-3xl bg-[#F3F3F5] p-4 space-y-3.5">
            {auditLogs.slice(0, 4).map((log, i) => {
              const I = ai[i % ai.length]
              return (
                <div key={log.id} className="flex items-center gap-3">
                  <I size={17} className="text-navy/70 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold truncate">{log.action.replace(/_/g, ' ')} · {log.target}</div>
                    <div className="text-[11px] text-mute truncate">By {log.actor} ({log.role})</div>
                  </div>
                  <ArrowUpRight size={14} className="text-mute shrink-0" />
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <div className="card p-5 flex items-center gap-6 flex-wrap">
        <div className="font-semibold text-sm w-full sm:w-auto">Patient Distribution ({seniors.length} Seniors · {doctors.length} Doctors)</div>
        <PieChart width={150} height={150}><Pie data={distCounts} dataKey="value" innerRadius={45} outerRadius={68} paddingAngle={3}>{distCounts.map(d => <Cell key={d.name} fill={d.c} />)}</Pie></PieChart>
        <div className="grid grid-cols-2 gap-x-8 gap-y-2">{distCounts.map(d => <div key={d.name} className="flex items-center text-sm"><i className="w-2.5 h-2.5 rounded-full mr-2" style={{ background: d.c }} />{d.name}<b className="ml-3">{d.value}</b></div>)}</div>
      </div>
    </div>
  )
}
