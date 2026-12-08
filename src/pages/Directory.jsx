import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { Page, Avatar, Badge } from '../components/common/ui'
import { seniors, doctors as seedDoctors, patients as seedPatients } from '../data/mock'
import { ROLES } from '../data/nav'

const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) || fallback } catch { return fallback }
}

export function Seniors() {
  const { role } = useOutletContext()
  const go = useNavigate()
  const [q, setQ] = useState('')
  const docs = load('cl_doctors', seedDoctors)
  const pats = load('cl_patients', seedPatients)

  if (role !== 'admin') {
    return <Page title="Access Restricted" sub="Only Super Admin can view all senior professionals." />
  }
  const rows = seniors.filter(s => (s.name + s.id + s.specialty).toLowerCase().includes(q.toLowerCase()))
  return (
    <Page title="Seniors" sub="All senior medical professionals. Click a senior to view profile and assign doctors or patients.">
      <div className="mb-4">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search seniors by name, ID or specialty"
          className="card px-4 py-2.5 text-sm outline-none w-full max-w-md"
        />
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
              const docCount = docs.filter(d => d.senior === s.name).length
              const patCount = pats.filter(p => p.senior === s.name).length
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
    </Page>
  )
}

export function Doctors() {
  const { role } = useOutletContext()
  const go = useNavigate()
  const [q, setQ] = useState('')
  const currentUser = ROLES[role]?.user
  const docs = load('cl_doctors', seedDoctors)
  const pats = load('cl_patients', seedPatients)

  const scoped = role === 'admin'
    ? docs
    : role === 'senior'
      ? docs.filter(d => d.senior === currentUser)
      : []

  if (role !== 'admin' && role !== 'senior') {
    return <Page title="Access Restricted" sub="You do not have access to this directory." />
  }

  const rows = scoped.filter(d => (d.name + d.id + d.specialty).toLowerCase().includes(q.toLowerCase()))

  return (
    <Page
      title={role === 'admin' ? 'Operational Doctors' : 'My Doctors'}
      sub={role === 'admin' ? 'All operational doctors across the organization.' : `Operational doctors under ${currentUser}.`}
    >
      <div className="mb-4">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search doctors by name, ID or specialty"
          className="card px-4 py-2.5 text-sm outline-none w-full max-w-md"
        />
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
              const patCount = pats.filter(p => p.doctor === d.name).length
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
    </Page>
  )
}
