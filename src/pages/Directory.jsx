import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { Plus, X } from 'lucide-react'
import { Page, Avatar, Badge } from '../components/common/ui'
import { ROLES } from '../data/nav'
import { useCareStore } from '../store/useCareStore'

export function Seniors() {
  const { role, authUser } = useOutletContext()
  const go = useNavigate()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [specialty, setSpecialty] = useState('Internal Medicine')
  const [saving, setSaving] = useState(false)
  const { seniors, doctors, patients, onboardStaffOrUser } = useCareStore()

  if (role !== 'admin') {
    return <Page title="Access Restricted" sub="Only Super Admin can view all senior professionals." />
  }

  const handleAddSenior = async e => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return
    setSaving(true)
    try {
      await onboardStaffOrUser(
        { name, email, password: 'Carelune@2026', role: 'senior', specialty },
        authUser
      )
      setName('')
      setEmail('')
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  const rows = seniors.filter(s => (s.name + s.id + (s.specialty || '')).toLowerCase().includes(q.toLowerCase()))
  return (
    <Page title="Seniors" sub="All senior medical professionals synced via Cloud Firestore & Zustand. Click a senior to manage assignments.">
      <div className="flex flex-wrap gap-3 mb-4">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search seniors by name, ID or specialty"
          className="card px-4 py-2.5 text-sm outline-none flex-1 min-w-48 max-w-md"
        />
        <button
          onClick={() => setOpen(true)}
          className="bg-navy text-white rounded-full px-4 py-2.5 text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus size={15} /> Register Senior
        </button>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-mute text-xs">
            <tr>
              {['Senior', 'ID', 'Specialty', 'Operational Doctors', 'Patients', 'Status'].map(h => (
                <th key={h} className="px-5 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(s => {
              const docCount = doctors.filter(d => d.senior === s.name).length
              const patCount = patients.filter(p => p.senior === s.name).length
              return (
                <tr key={s.id} onClick={() => go(s.id)} className="cursor-pointer border-t border-line hover:bg-bg/60">
                  <td className="px-5 py-3"><div className="flex items-center gap-3"><Avatar name={s.name} />{s.name}</div></td>
                  <td className="px-5 text-mute">{s.id}</td>
                  <td className="px-5">{s.specialty}</td>
                  <td className="px-5">{docCount}</td>
                  <td className="px-5">{patCount}</td>
                  <td className="px-5"><Badge s={s.status} /></td>
                </tr>
              )
            })}
            {!rows.length && <tr><td colSpan={6} className="p-10 text-center text-mute">No seniors match your search.</td></tr>}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 bg-navy/40 grid place-items-center z-40 p-4">
          <form onSubmit={handleAddSenior} className="card p-6 w-full max-w-md space-y-3.5">
            <div className="flex justify-between items-center font-semibold">
              Register New Senior
              <button type="button" onClick={() => setOpen(false)}><X size={18} /></button>
            </div>
            <div>
              <label className="text-xs text-mute block mb-1">Full Name</label>
              <input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="Dr. Priya Nair" className="w-full border border-line rounded-xl px-3.5 py-2 text-sm outline-none" />
            </div>
            <div>
              <label className="text-xs text-mute block mb-1">Official Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="priya@carelune.com" className="w-full border border-line rounded-xl px-3.5 py-2 text-sm outline-none" />
            </div>
            <div>
              <label className="text-xs text-mute block mb-1">Specialty</label>
              <input value={specialty} onChange={e => setSpecialty(e.target.value)} className="w-full border border-line rounded-xl px-3.5 py-2 text-sm outline-none" />
            </div>
            <button type="submit" disabled={saving} className="w-full bg-navy text-white rounded-full py-2.5 text-sm font-semibold disabled:opacity-50">
              {saving ? 'Registering…' : 'Save Senior'}
            </button>
          </form>
        </div>
      )}
    </Page>
  )
}

export function Doctors() {
  const { role, authUser } = useOutletContext()
  const go = useNavigate()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [specialty, setSpecialty] = useState('Home Care & Rehab')
  const [pin, setPin] = useState('1234')
  const [saving, setSaving] = useState(false)
  const currentUser = authUser?.name || ROLES[role]?.user
  const { seniors, doctors, patients, onboardStaffOrUser } = useCareStore()
  const [senior, setSenior] = useState(seniors[0]?.name || 'Dr. Sarah Wilson')

  const scoped = role === 'admin'
    ? doctors
    : role === 'senior'
      ? doctors.filter(d => d.senior === currentUser)
      : []

  if (role !== 'admin' && role !== 'senior') {
    return <Page title="Access Restricted" sub="You do not have access to this directory." />
  }

  const handleAddDoctor = async e => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return
    setSaving(true)
    try {
      await onboardStaffOrUser(
        {
          name,
          email,
          password: 'Carelune@2026',
          role: 'doctor',
          specialty,
          senior: role === 'senior' ? currentUser : senior,
          pin,
        },
        authUser
      )
      setName('')
      setEmail('')
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  const rows = scoped.filter(d => (d.name + d.id + (d.specialty || '')).toLowerCase().includes(q.toLowerCase()))

  return (
    <Page
      title={role === 'admin' ? 'Operational Doctors' : 'My Doctors'}
      sub={role === 'admin' ? 'All operational doctors across the organization.' : `Operational doctors under ${currentUser}. Click a doctor to assign patients.`}
    >
      <div className="flex flex-wrap gap-3 mb-4">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search doctors by name, ID or specialty"
          className="card px-4 py-2.5 text-sm outline-none flex-1 min-w-48 max-w-md"
        />
        <button
          onClick={() => setOpen(true)}
          className="bg-navy text-white rounded-full px-4 py-2.5 text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus size={15} /> Add Operational Doctor
        </button>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-mute text-xs">
            <tr>
              {['Doctor', 'ID', 'Specialty', ...(role === 'admin' ? ['Senior'] : []), 'Patients', 'Status'].map(h => (
                <th key={h} className="px-5 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(d => {
              const patCount = patients.filter(p => p.doctor === d.name).length
              return (
                <tr key={d.id} onClick={() => go(d.id)} className="cursor-pointer border-t border-line hover:bg-bg/60">
                  <td className="px-5 py-3"><div className="flex items-center gap-3"><Avatar name={d.name} />{d.name}</div></td>
                  <td className="px-5 text-mute">{d.id}</td>
                  <td className="px-5">{d.specialty}</td>
                  {role === 'admin' && <td className="px-5">{d.senior}</td>}
                  <td className="px-5">{patCount}</td>
                  <td className="px-5"><Badge s={d.status === 'Available' ? 'Active' : 'Under Observation'} /></td>
                </tr>
              )
            })}
            {!rows.length && <tr><td colSpan={role === 'admin' ? 6 : 5} className="p-10 text-center text-mute">No operational doctors found.</td></tr>}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 bg-navy/40 grid place-items-center z-40 p-4">
          <form onSubmit={handleAddDoctor} className="card p-6 w-full max-w-md space-y-3.5">
            <div className="flex justify-between items-center font-semibold">
              Add Operational Doctor
              <button type="button" onClick={() => setOpen(false)}><X size={18} /></button>
            </div>
            <div>
              <label className="text-xs text-mute block mb-1">Full Name</label>
              <input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="Dr. Kiran Raj" className="w-full border border-line rounded-xl px-3.5 py-2 text-sm outline-none" />
            </div>
            <div>
              <label className="text-xs text-mute block mb-1">Official Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="kiran@carelune.com" className="w-full border border-line rounded-xl px-3.5 py-2 text-sm outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs text-mute block mb-1">Specialty</label>
                <input value={specialty} onChange={e => setSpecialty(e.target.value)} className="w-full border border-line rounded-xl px-3.5 py-2 text-sm outline-none" />
              </div>
              <div>
                <label className="text-xs text-mute block mb-1">Staff PIN</label>
                <input type="password" value={pin} onChange={e => setPin(e.target.value)} className="w-full border border-line rounded-xl px-3.5 py-2 text-sm outline-none" />
              </div>
            </div>
            {role === 'admin' && (
              <div>
                <label className="text-xs text-mute block mb-1">Supervising Senior</label>
                <select value={senior} onChange={e => setSenior(e.target.value)} className="w-full border border-line rounded-xl px-3 py-2 text-sm">
                  {seniors.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                </select>
              </div>
            )}
            <button type="submit" disabled={saving} className="w-full bg-navy text-white rounded-full py-2.5 text-sm font-semibold disabled:opacity-50">
              {saving ? 'Adding…' : 'Save Operational Doctor'}
            </button>
          </form>
        </div>
      )}
    </Page>
  )
}
