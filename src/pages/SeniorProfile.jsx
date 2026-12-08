import { useState, useEffect } from 'react'
import { useParams, Link, useOutletContext } from 'react-router-dom'
import { ArrowLeft, Plus } from 'lucide-react'
import { seniors, doctors as seedDoctors, patients as seedPatients } from '../data/mock'
import { Avatar, Badge, Page } from '../components/common/ui'

export default function SeniorProfile() {
  const { id } = useParams()
  const { role } = useOutletContext()
  const senior = seniors.find(s => s.id === id)

  const [docs, setDocs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cl_doctors')) || seedDoctors } catch { return seedDoctors }
  })
  const [pats, setPats] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cl_patients')) || seedPatients } catch { return seedPatients }
  })

  useEffect(() => { localStorage.setItem('cl_doctors', JSON.stringify(docs)) }, [docs])
  useEffect(() => { localStorage.setItem('cl_patients', JSON.stringify(pats)) }, [pats])

  const [selDoc, setSelDoc] = useState('')
  const [selPat, setSelPat] = useState('')

  if (role !== 'admin') {
    return <Page title="Access Restricted" sub="Only Super Admin can view and manage senior profiles." />
  }

  if (!senior) {
    return <div className="card p-10 text-center text-mute">Senior not found.</div>
  }

  const assignedDocs = docs.filter(d => d.senior === senior.name)
  const unassignedDocs = docs.filter(d => d.senior !== senior.name)

  const assignedPats = pats.filter(p => p.senior === senior.name)
  const unassignedPats = pats.filter(p => p.senior !== senior.name)

  const assignDoc = () => {
    if (!selDoc) return
    setDocs(docs.map(d => d.id === selDoc ? { ...d, senior: senior.name } : d))
    setSelDoc('')
  }

  const assignPat = () => {
    if (!selPat) return
    setPats(pats.map(p => p.id === selPat ? { ...p, senior: senior.name } : p))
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
          <div className="text-xs text-mute">{senior.id} · {senior.specialty}</div>
        </div>
        <div className="ml-auto"><Badge s={senior.status} /></div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Operational Doctors under this Senior */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="font-semibold text-sm">Operational Doctors ({assignedDocs.length})</div>
              <div className="text-xs text-mute">Doctors assigned to {senior.name}</div>
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            <select
              value={selDoc}
              onChange={e => setSelDoc(e.target.value)}
              className="border border-line rounded-xl px-3 py-2 text-sm flex-1 outline-none"
            >
              <option value="">Select operational doctor to assign…</option>
              {unassignedDocs.map(d => (
                <option key={d.id} value={d.id}>{d.name} ({d.senior})</option>
              ))}
            </select>
            <button
              onClick={assignDoc}
              disabled={!selDoc}
              className="bg-navy text-white rounded-xl px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-40"
            >
              <Plus size={15} />Assign
            </button>
          </div>

          <div className="divide-y divide-line">
            {assignedDocs.map(d => (
              <div key={d.id} className="py-3 flex items-center gap-3">
                <Avatar name={d.name} />
                <div className="flex-1">
                  <div className="text-sm font-medium">{d.name}</div>
                  <div className="text-xs text-mute">{d.id} · {d.specialty}</div>
                </div>
                <Badge s={d.status === 'Available' ? 'Active' : 'Under Observation'} />
              </div>
            ))}
            {!assignedDocs.length && (
              <div className="py-6 text-center text-xs text-mute">No operational doctors assigned yet.</div>
            )}
          </div>
        </div>

        {/* Patients under this Senior */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="font-semibold text-sm">Patients ({assignedPats.length})</div>
              <div className="text-xs text-mute">Patients assigned to {senior.name}</div>
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            <select
              value={selPat}
              onChange={e => setSelPat(e.target.value)}
              className="border border-line rounded-xl px-3 py-2 text-sm flex-1 outline-none"
            >
              <option value="">Select patient to assign…</option>
              {unassignedPats.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.senior})</option>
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
