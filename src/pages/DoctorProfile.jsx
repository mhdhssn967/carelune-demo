import { useState, useEffect } from 'react'
import { useParams, Link, useOutletContext } from 'react-router-dom'
import { ArrowLeft, Plus } from 'lucide-react'
import { doctors as seedDoctors, patients as seedPatients } from '../data/mock'
import { ROLES } from '../data/nav'
import { Avatar, Badge, Page } from '../components/common/ui'

export default function DoctorProfile() {
  const { id } = useParams()
  const { role } = useOutletContext()
  const currentUser = ROLES[role]?.user

  const [docs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cl_doctors')) || seedDoctors } catch { return seedDoctors }
  })
  const [pats, setPats] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cl_patients')) || seedPatients } catch { return seedPatients }
  })

  useEffect(() => { localStorage.setItem('cl_patients', JSON.stringify(pats)) }, [pats])

  const [selPat, setSelPat] = useState('')
  const doctor = docs.find(d => d.id === id)

  if (role !== 'admin' && role !== 'senior') {
    return <Page title="Access Restricted" sub="You do not have access to this doctor profile." />
  }

  if (!doctor) {
    return <div className="card p-10 text-center text-mute">Doctor not found.</div>
  }

  if (role === 'senior' && doctor.senior !== currentUser) {
    return <Page title="Access Restricted" sub="This doctor is not assigned under you." />
  }

  const assignedPats = pats.filter(p => p.doctor === doctor.name)
  const assignablePats = pats.filter(p =>
    p.doctor !== doctor.name && (role === 'admin' || p.senior === currentUser)
  )

  const assignPat = () => {
    if (!selPat) return
    setPats(pats.map(p => p.id === selPat ? { ...p, doctor: doctor.name } : p))
    setSelPat('')
  }

  return (
    <div>
      <Link to={`/${role}/doctors`} className="text-xs text-mute flex items-center gap-1 mb-3">
        <ArrowLeft size={13} />{role === 'admin' ? 'Operational Doctors' : 'My Doctors'}
      </Link>

      <div className="card p-5 flex items-center gap-4 mb-5 flex-wrap">
        <Avatar name={doctor.name} size={56} />
        <div>
          <div className="font-bold text-lg">{doctor.name}</div>
          <div className="text-xs text-mute">{doctor.id} · {doctor.specialty} · Senior: {doctor.senior}</div>
        </div>
        <div className="ml-auto"><Badge s={doctor.status === 'Available' ? 'Active' : 'Under Observation'} /></div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="font-semibold text-sm">Assigned Patients ({assignedPats.length})</div>
            <div className="text-xs text-mute">Patients currently assigned to {doctor.name}</div>
          </div>
        </div>

        <div className="flex gap-2 mb-4 max-w-xl">
          <select
            value={selPat}
            onChange={e => setSelPat(e.target.value)}
            className="border border-line rounded-xl px-3 py-2 text-sm flex-1 outline-none"
          >
            <option value="">Select patient to assign…</option>
            {assignablePats.map(p => (
              <option key={p.id} value={p.id}>{p.name} ({p.id} · Current: {p.doctor})</option>
            ))}
          </select>
          <button
            onClick={assignPat}
            disabled={!selPat}
            className="bg-navy text-white rounded-xl px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-40"
          >
            <Plus size={15} />Assign
          </button>
        </div>

        <div className="divide-y divide-line">
          {assignedPats.map(p => (
            <Link key={p.id} to={`/${role}/patients/${p.id}`} className="py-3 flex items-center gap-3 hover:bg-bg/50 rounded-xl px-2 -mx-2">
              <Avatar name={p.name} />
              <div className="flex-1">
                <div className="text-sm font-medium">{p.name}</div>
                <div className="text-xs text-mute">{p.id} · Age {p.age} · Last visit: {p.last}</div>
              </div>
              <Badge s={p.status} />
            </Link>
          ))}
          {!assignedPats.length && (
            <div className="py-6 text-center text-xs text-mute">No patients assigned to this doctor yet.</div>
          )}
        </div>
      </div>
    </div>
  )
}
