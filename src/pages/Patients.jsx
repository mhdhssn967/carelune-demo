import { useNavigate, useOutletContext } from 'react-router-dom'
import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Page, Badge, Avatar } from '../components/common/ui'
import { ROLES } from '../data/nav'
import { useCareStore } from '../store/useCareStore'

export default function Patients() {
  const { role, authUser } = useOutletContext()
  const currentUser = authUser?.name || ROLES[role]?.user
  const { patients, seniors, addPatient } = useCareStore()
  const go = useNavigate()
  const [q, setQ] = useState('')
  const [st, setSt] = useState('All')
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [age, setAge] = useState('70')
  const [senior, setSenior] = useState(seniors[0]?.name || 'Dr. Sarah Wilson')
  const [diagnosis, setDiagnosis] = useState('Post-surgical recovery')

  if (role !== 'admin' && role !== 'senior' && role !== 'doctor') {
    return <Page title="Access Restricted" sub="You do not have access to the patient directory." />
  }

  const scoped = role === 'admin'
    ? patients
    : role === 'senior'
      ? patients.filter(p => p.senior === currentUser)
      : patients.filter(p => p.doctor === currentUser)

  const rows = scoped.filter(
    p => (st === 'All' || p.status === st) && (p.name + p.id).toLowerCase().includes(q.toLowerCase())
  )

  const handleAdd = e => {
    e.preventDefault()
    if (!name.trim()) return
    addPatient(
      {
        name,
        age: Number(age) || 70,
        senior,
        doctor: role === 'doctor' ? currentUser : 'Unassigned',
        diagnosis,
      },
      authUser
    )
    setName('')
    setOpen(false)
  }

  return (
    <Page
      title={role === 'admin' ? 'Patients' : 'My Patients'}
      sub={
        role === 'admin'
          ? 'All patients across the organization (synced with Cloud Firestore).'
          : role === 'senior'
            ? `Patients assigned under ${currentUser}.`
            : `Patients assigned to ${currentUser}.`
      }
    >
      <div className="flex flex-wrap gap-3 mb-4">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search by name or ID"
          className="card px-4 py-2.5 text-sm outline-none flex-1 min-w-48"
        />
        <select value={st} onChange={e => setSt(e.target.value)} className="card px-3 text-sm">
          {['All', 'Active', 'Under Observation', 'Critical Attention', 'Discharged'].map(s => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {role === 'admin' && (
          <button
            onClick={() => setOpen(true)}
            className="bg-navy text-white rounded-full px-4 py-2.5 text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus size={15} />Add New Patient
          </button>
        )}
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-mute text-xs">
            <tr>
              {['Patient', 'ID', 'Age', ...(role === 'admin' ? ['Senior', 'Doctor'] : []), 'Status', 'Last Visit'].map(h => (
                <th key={h} className="px-5 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(p => (
              <tr key={p.id} onClick={() => go(p.id)} className="cursor-pointer border-t border-line hover:bg-bg/60">
                <td className="px-5 py-3"><div className="flex items-center gap-3"><Avatar name={p.name} />{p.name}</div></td>
                <td className="px-5 text-mute">{p.id}</td>
                <td className="px-5">{p.age}</td>
                {role === 'admin' && <td className="px-5">{p.senior}</td>}
                {role === 'admin' && <td className="px-5">{p.doctor}</td>}
                <td className="px-5"><Badge s={p.status} /></td>
                <td className="px-5 text-mute">{p.last}</td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={role === 'admin' ? 7 : 5} className="p-10 text-center text-mute">
                  No patients match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 bg-navy/40 grid place-items-center z-40 p-4">
          <form onSubmit={handleAdd} className="card p-6 w-full max-w-md space-y-3.5">
            <div className="flex justify-between items-center font-semibold">
              Register New Patient
              <button type="button" onClick={() => setOpen(false)}><X size={18} /></button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-2">
                <label className="text-xs text-mute block mb-1">Full Name</label>
                <input
                  autoFocus
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Patient full name"
                  className="w-full border border-line rounded-xl px-3.5 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-mute block mb-1">Age</label>
                <input
                  type="number"
                  value={age}
                  onChange={e => setAge(e.target.value)}
                  className="w-full border border-line rounded-xl px-3 py-2 text-sm outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-mute block mb-1">Primary Diagnosis</label>
              <input
                value={diagnosis}
                onChange={e => setDiagnosis(e.target.value)}
                className="w-full border border-line rounded-xl px-3.5 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-mute block mb-1">Assign Senior (Senior will assign Operational Doctor)</label>
              <select value={senior} onChange={e => setSenior(e.target.value)} className="w-full border border-line rounded-xl px-3 py-2 text-sm">
                {seniors.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
              </select>
            </div>
            <button type="submit" className="w-full bg-navy text-white rounded-full py-2.5 text-sm font-semibold">
              Save Patient to Firestore
            </button>
          </form>
        </div>
      )}
    </Page>
  )
}
