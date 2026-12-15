import { useState } from 'react'
import { useParams, Link, useOutletContext } from 'react-router-dom'
import { ArrowLeft, Plus } from 'lucide-react'
import { Avatar, Badge, Page } from '../components/common/ui'
import { useCareStore } from '../store/useCareStore'

export default function SeniorProfile() {
  const { id } = useParams()
  const { role, authUser } = useOutletContext()
  const { seniors, doctors, patients, assignDoctorToSenior, assignPatientToSenior } = useCareStore()
  const senior = seniors.find(s => s.id === id)

  const [selDoc, setSelDoc] = useState('')
  const [selPat, setSelPat] = useState('')

  if (role !== 'admin') {
    return <Page title="Access Restricted" sub="Only Super Admin can view and manage senior profiles." />
  }

  if (!senior) {
    return <div className="card p-10 text-center text-mute">Senior not found.</div>
  }

  const assignedDocs = doctors.filter(d => d.senior === senior.name)
  const unassignedDocs = doctors.filter(d => d.senior !== senior.name)

  const assignedPats = patients.filter(p => p.senior === senior.name)
  const unassignedPats = patients.filter(p => p.senior !== senior.name)

  const handleAssignDoc = () => {
    if (!selDoc) return
    assignDoctorToSenior(selDoc, senior.name, authUser)
    setSelDoc('')
  }

  const handleAssignPat = () => {
    if (!selPat) return
    assignPatientToSenior(selPat, senior.name, authUser)
    setSelPat('')
  }

  return (
    <div>
      <Link to={`/${role}/seniors`} className="text-xs text-mute flex items-center gap-1 mb-3">
        <ArrowLeft size={13} />Seniors
      </Link>

      <div className="card p-5 flex items-center gap-4 mb-5 flex-wrap">
        <Avatar name={senior.name} size={56} />
        <div>
          <div className="font-bold text-lg">{senior.name}</div>
          <div className="text-xs text-mute">{senior.id} · {senior.specialty} {senior.email ? `· ${senior.email}` : ''}</div>
        </div>
        <div className="ml-auto"><Badge s={senior.status} /></div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card p-4 sm:p-5 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="font-semibold text-sm">Operational Doctors ({assignedDocs.length})</div>
              <div className="text-xs text-mute">Doctors assigned to {senior.name}</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            <select
              value={selDoc}
              onChange={e => setSelDoc(e.target.value)}
              className="border border-line rounded-xl px-3 py-2 text-sm w-full sm:flex-1 min-w-0 outline-none"
            >
              <option value="">Select operational doctor to assign…</option>
              {unassignedDocs.map(d => (
                <option key={d.id} value={d.id}>{d.name} ({d.senior})</option>
              ))}
            </select>
            <button
              onClick={handleAssignDoc}
              disabled={!selDoc}
              className="bg-navy text-white rounded-xl px-4 py-2 text-sm flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-40"
            >
              <Plus size={15} />Assign
            </button>
          </div>

          <div className="divide-y divide-line">
            {assignedDocs.map(d => (
              <Link key={d.id} to={`/${role}/doctors/${d.id}`} className="py-3 flex items-center gap-3 hover:bg-bg/50 rounded-xl px-2 -mx-2">
                <Avatar name={d.name} />
                <div className="flex-1">
                  <div className="text-sm font-medium">{d.name}</div>
                  <div className="text-xs text-mute">{d.id} · {d.specialty}</div>
                </div>
                <Badge s={d.status === 'Available' ? 'Active' : 'Under Observation'} />
              </Link>
            ))}
            {!assignedDocs.length && (
              <div className="py-6 text-center text-xs text-mute">No operational doctors assigned yet.</div>
            )}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="font-semibold text-sm">Patients ({assignedPats.length})</div>
              <div className="text-xs text-mute">Patients assigned to {senior.name}</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            <select
              value={selPat}
              onChange={e => setSelPat(e.target.value)}
              className="border border-line rounded-xl px-3 py-2 text-sm w-full sm:flex-1 min-w-0 outline-none"
            >
              <option value="">Select patient to assign…</option>
              {unassignedPats.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.senior})</option>
              ))}
            </select>
            <button
              onClick={handleAssignPat}
              disabled={!selPat}
              className="bg-navy text-white rounded-xl px-4 py-2 text-sm flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-40"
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
                  <div className="text-xs text-mute">{p.id} · Age {p.age} · Doctor: {p.doctor}</div>
                </div>
                <Badge s={p.status} />
              </Link>
            ))}
            {!assignedPats.length && (
              <div className="py-6 text-center text-xs text-mute">No patients assigned yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
