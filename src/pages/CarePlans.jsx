import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { ChevronDown, Plus, Save } from 'lucide-react'
import { patients } from '../data/mock'
import { ROLES } from '../data/nav'
import { Page } from '../components/common/ui'

const ST = ['Not Started', 'In Progress', 'Completed', 'Partially Completed', 'Unable to Complete', 'Requires Review']
const DOCS = ['Dr. Rahul Menon', 'Dr. Anjali Nair', 'Dr. David Mathew', 'Dr. Neha Thomas', 'Dr. Arjun Kumar']
const T = (title, items) => ({ title, doctor: DOCS[0], status: 'Not Started', freq: 'Daily', open: false, items: items.map(t => ({ t, done: false })) })
const seed = [{
  patient: 'John Mathew',
  name: 'Post-Surgical Recovery',
  tasks: [
    T('Morning Health Assessment', ['Measure blood pressure', 'Check body temperature', 'Measure oxygen saturation', 'Record blood glucose', 'Record patient condition']),
    T('Medication Management', ['Verify medication schedule', 'Administer prescribed medication', 'Record medication administration', 'Check for adverse reactions']),
    T('Physiotherapy', ['Assisted limb movement', 'Walking exercise', 'Range-of-motion assessment', 'Record patient response']),
  ],
}]

export default function CarePlans() {
  const { role } = useOutletContext()
  const currentUser = ROLES[role]?.user
  const [plans, setPlans] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cl_plans')) || seed } catch { return seed }
  })
  const [i, setI] = useState(0)
  const [saved, setSaved] = useState(false)
  const [nt, setNt] = useState('')
  const [ni, setNi] = useState({})

  const allowedPatients = role === 'admin'
    ? patients
    : role === 'doctor'
      ? patients.filter(p => p.doctor === currentUser)
      : role === 'patient'
        ? patients.filter(p => p.name === currentUser)
        : []

  const allowedNames = new Set(allowedPatients.map(p => p.name))
  const visiblePlans = plans.filter(p => allowedNames.has(p.patient))
  const safeIdx = Math.min(i, Math.max(0, visiblePlans.length - 1))
  const pl = visiblePlans[safeIdx]

  if (role === 'senior') {
    return <Page title="Access Restricted" sub="Seniors only view operational doctors under them." />
  }

  if (!pl) {
    return <Page title={role === 'patient' ? 'My Care Plan' : 'Care Plans'} sub="No care plans assigned yet." />
  }

  const realIdx = plans.indexOf(pl)
  const upd = fn => { setPlans(plans.map((p, k) => k === realIdx ? fn(p) : p)); setSaved(false) }
  const setTask = (j, patch) => upd(p => ({ ...p, tasks: p.tasks.map((t, k) => k === j ? { ...t, ...patch } : t) }))
  const save = () => { localStorage.setItem('cl_plans', JSON.stringify(plans)); setSaved(true) }
  const newPlan = () => {
    const target = allowedPatients[plans.length % allowedPatients.length]?.name || currentUser
    setPlans([...plans, { patient: target, name: 'New Care Plan', tasks: [] }])
    setI(visiblePlans.length)
  }

  const all = pl.tasks.flatMap(t => t.items)
  const pct = all.length ? Math.round(all.filter(x => x.done).length / all.length * 100) : 0
  const canEdit = role === 'admin' || role === 'doctor'

  return (
    <Page
      title={role === 'patient' ? 'My Care Plan' : 'Care Plans'}
      sub={role === 'patient' ? 'Your active care plan and daily checklist.' : 'Build structured plans: tasks, subtasks and checklists.'}
    >
      {canEdit && (
        <div className="flex flex-wrap gap-2 mb-4">
          {visiblePlans.map((p, k) => (
            <button key={k} onClick={() => setI(k)} className={`px-4 py-2 rounded-full text-sm ${k === safeIdx ? 'bg-pink font-semibold' : 'card'}`}>{p.patient}</button>
          ))}
          <button onClick={newPlan} className="px-4 py-2 rounded-full text-sm card flex items-center gap-1"><Plus size={14} />New plan</button>
        </div>
      )}

      <div className="card p-5 mb-4">
        <div className="flex flex-wrap gap-3 items-center">
          {canEdit ? (
            <>
              <select value={pl.patient} onChange={e => upd(p => ({ ...p, patient: e.target.value }))} className="border border-line rounded-xl px-3 py-2 text-sm">
                {allowedPatients.map(p => <option key={p.id}>{p.name}</option>)}
              </select>
              <input value={pl.name} onChange={e => upd(p => ({ ...p, name: e.target.value }))} className="border border-line rounded-xl px-3 py-2 text-sm flex-1 min-w-40 font-semibold" />
              <button onClick={save} className="bg-navy text-white rounded-xl px-4 py-2 text-sm flex items-center gap-2"><Save size={14} />{saved ? 'Saved' : 'Save plan'}</button>
            </>
          ) : (
            <div className="font-semibold text-base">{pl.name}</div>
          )}
        </div>
        <div className="mt-4 flex items-center gap-3 text-xs text-mute">
          <div className="h-2 flex-1 bg-bg rounded-full overflow-hidden"><div className="h-full bg-teal transition-all" style={{ width: pct + '%' }} /></div>
          {pct}% complete
        </div>
      </div>

      <div className="space-y-3">
        {pl.tasks.map((t, j) => {
          const dn = t.items.filter(x => x.done).length
          return (
            <div key={j} className="card">
              <button onClick={() => setTask(j, { open: !t.open })} className="w-full flex items-center gap-3 p-4 text-left">
                <ChevronDown size={16} className={`transition ${t.open ? '' : '-rotate-90'}`} />
                <span className="font-semibold text-sm flex-1">{t.title}</span>
                <span className="text-xs text-mute">{dn}/{t.items.length}</span>
              </button>
              {t.open && (
                <div className="px-4 pb-4 border-t border-line pt-3">
                  {canEdit && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      <select value={t.doctor} onChange={e => setTask(j, { doctor: e.target.value })} className="border border-line rounded-lg px-2 py-1.5 text-xs">{DOCS.map(d => <option key={d}>{d}</option>)}</select>
                      <select value={t.status} onChange={e => setTask(j, { status: e.target.value })} className="border border-line rounded-lg px-2 py-1.5 text-xs">{ST.map(s => <option key={s}>{s}</option>)}</select>
                      <select value={t.freq} onChange={e => setTask(j, { freq: e.target.value })} className="border border-line rounded-lg px-2 py-1.5 text-xs">{['Daily', 'Weekly', 'Custom', 'One-time'].map(s => <option key={s}>{s}</option>)}</select>
                    </div>
                  )}
                  {t.items.map((x, k) => (
                    <label key={k} className="flex items-center gap-2.5 py-1.5 text-sm cursor-pointer">
                      <input type="checkbox" checked={x.done} disabled={!canEdit} onChange={() => setTask(j, { items: t.items.map((y, m) => m === k ? { ...y, done: !y.done } : y) })} className="accent-[#91C9C3] w-4 h-4" />
                      <span className={x.done ? 'line-through text-mute' : ''}>{x.t}</span>
                    </label>
                  ))}
                  {canEdit && (
                    <div className="flex gap-2 mt-2">
                      <input value={ni[j] || ''} onChange={e => setNi({ ...ni, [j]: e.target.value })} placeholder="Add checklist item" className="border border-line rounded-lg px-3 py-1.5 text-sm flex-1 outline-none" />
                      <button onClick={() => { if (!(ni[j] || '').trim()) return; setTask(j, { items: [...t.items, { t: ni[j], done: false }] }); setNi({ ...ni, [j]: '' }) }} className="bg-pink-light rounded-lg px-3 text-sm">Add</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
        {!pl.tasks.length && <div className="card p-8 text-center text-mute text-sm">No tasks yet. Add the first one below.</div>}
      </div>

      {canEdit && (
        <div className="flex gap-2 mt-4">
          <input value={nt} onChange={e => setNt(e.target.value)} placeholder="New task title" className="card px-4 py-2.5 text-sm flex-1 outline-none" />
          <button onClick={() => { if (!nt.trim()) return; upd(p => ({ ...p, tasks: [...p.tasks, { ...T(nt, []), open: true }] })); setNt('') }} className="bg-navy text-white rounded-xl px-4 text-sm">Add task</button>
        </div>
      )}
    </Page>
  )
}
