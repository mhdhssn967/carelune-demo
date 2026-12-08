import { useNavigate, useOutletContext } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Plus, X } from 'lucide-react'
import { Page, Badge, Avatar } from '../components/common/ui'
import { patients as seed } from '../data/mock'
import { ROLES } from '../data/nav'

export default function Patients() {
  const { role } = useOutletContext()
  const currentUser = ROLES[role]?.user
  const [list, setList] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cl_patients')) || seed } catch { return seed }
  })
  const go = useNavigate()
  const [q, setQ] = useState('')
  const [st, setSt] = useState('All')
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')

  useEffect(() => { localStorage.setItem('cl_patients', JSON.stringify(list)) }, [list])

  if (role !== 'admin' && role !== 'senior' && role !== 'doctor') {
    return <Page title="Access Restricted" sub="You do not have access to the patient directory." />
  }

  const scoped = role === 'admin'
    ? list
    : role === 'senior'
      ? list.filter(p => p.senior === currentUser)
      : list.filter(p => p.doctor === currentUser)
  const rows = scoped.filter(p => (st === 'All' || p.status === st) && (p.name + p.id).toLowerCase().includes(q.toLowerCase()))

  const add = () => {
    if (!name.trim()) return
    setList([{ id: 'CL-' + (1001 + list.length), name, age: 70, senior: 'Dr. Sarah Wilson', doctor: role === 'doctor' ? currentUser : 'Dr. Rahul Menon', status: 'Active', last: '—' }, ...list])
    setName('')
    setOpen(false)
  }

  return (
    <Page
      title={role === 'admin' ? 'Patients' : 'My Patients'}
      sub={role === 'admin' ? 'All patients across the organization.' : role === 'senior' ? `Patients assigned under ${currentUser}.` : `Patients assigned to ${currentUser}.`}
    >
      <div className="flex flex-wrap gap-3 mb-4">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by name or ID" className="card px-4 py-2.5 text-sm outline-none flex-1 min-w-48" />
        <select value={st} onChange={e => setSt(e.target.value)} className="card px-3 text-sm">
          {['All', 'Active', 'Under Observation', 'Critical Attention', 'Discharged'].map(s => <option key={s}>{s}</option>)}
        </select>
        {role === 'admin' && (
          <button onClick={() => setOpen(true)} className="bg-navy text-white rounded-xl px-4 py-2.5 text-sm flex items-center gap-2">
            <Plus size={16} />Add New Patient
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
            {!rows.length && <tr><td colSpan={role === 'admin' ? 7 : 5} className="p-10 text-center text-mute">No patients match your search.</td></tr>}
          </tbody>
        </table>
      </div>
      {open && (
        <div className="fixed inset-0 bg-navy/40 grid place-items-center z-40 p-4">
          <div className="card p-6 w-full max-w-sm">
            <div className="flex justify-between mb-4 font-semibold">New Patient<button onClick={() => setOpen(false)}><X size={18} /></button></div>
            <input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="Full name" className="w-full border border-line rounded-xl px-4 py-2.5 text-sm outline-none mb-4" />
            <button onClick={add} className="w-full bg-navy text-white rounded-xl py-2.5 text-sm">Save patient</button>
          </div>
        </div>
      )}
    </Page>
  )
}
