import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { UserPlus, KeyRound, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { Page, Badge } from '../components/common/ui'
import { useCareStore } from '../store/useCareStore'

export default function AdminSecurity() {
  const { role, authUser } = useOutletContext()
  const { seniors, doctors, auditLogs, onboardStaffOrUser, setDoctorPin } = useCareStore()

  // Onboarding state
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('Carelune@2026')
  const [newRole, setNewRole] = useState('doctor')
  const [specialty, setSpecialty] = useState('Home Rehab & Care')
  const [senior, setSenior] = useState(seniors[0]?.name || 'Dr. Sarah Wilson')
  const [pin, setPin] = useState('1234')
  const [creating, setCreating] = useState(false)
  const [onboardMsg, setOnboardMsg] = useState('')

  // PIN Rotation state
  const [selDocId, setSelDocId] = useState(doctors[0]?.id || 'DR-201')
  const [newPin, setNewPin] = useState('')
  const [pinMsg, setPinMsg] = useState('')
  const [filterQ, setFilterQ] = useState('')

  if (role !== 'admin') {
    return <Page title="Access Restricted" sub="Only Super Admin can manage onboarding, PIN hashes, and audit logs." />
  }

  const handleOnboard = async e => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !password) return
    setCreating(true)
    setOnboardMsg('')
    try {
      const created = await onboardStaffOrUser(
        { name, email, password, role: newRole, specialty, senior, pin },
        authUser
      )
      setOnboardMsg(`Onboarded ${created.name} (${created.role}) in Firebase Auth & Firestore`)
      setName('')
      setEmail('')
      setTimeout(() => setOnboardMsg(''), 4000)
    } finally {
      setCreating(false)
    }
  }

  const handleRotatePin = async e => {
    e.preventDefault()
    if (!selDocId || newPin.trim().length < 4) return
    await setDoctorPin(selDocId, newPin.trim(), authUser)
    setNewPin('')
    setPinMsg('Updated salted SHA-256 PIN hash in Firestore')
    setTimeout(() => setPinMsg(''), 3500)
  }

  const filteredLogs = auditLogs.filter(l =>
    `${l.action} ${l.actor} ${l.target} ${l.details}`.toLowerCase().includes(filterQ.toLowerCase())
  )

  return (
    <Page
      title="Onboarding, Staff PINs & Audit Logs"
      sub="Provision Firebase Auth accounts with RBAC roles, rotate SHA-256 operational doctor PINs, and inspect immutable audit logs."
    >
      <div className="grid lg:grid-cols-2 gap-5 mb-6">
        {/* User Onboarding Card */}
        <form onSubmit={handleOnboard} className="card p-5 space-y-3.5">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <UserPlus size={16} className="text-teal-700" />
            <span>Onboard Clinical Staff or Patient</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-mute block mb-1">Full Name</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Dr. Meera Krishnan"
                className="w-full border border-line rounded-xl px-3 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-mute block mb-1">Official Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="meera@carelune.com"
                className="w-full border border-line rounded-xl px-3 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-mute block mb-1">RBAC Role</label>
              <select value={newRole} onChange={e => setNewRole(e.target.value)} className="w-full border border-line rounded-xl px-3 py-2 text-sm">
                <option value="senior">Senior Medical Professional</option>
                <option value="doctor">Operational Doctor</option>
                <option value="patient">Patient</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-mute block mb-1">Temporary Password</label>
              <input
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full border border-line rounded-xl px-3 py-2 text-sm outline-none"
              />
            </div>
            {newRole !== 'patient' && (
              <div>
                <label className="text-xs text-mute block mb-1">Specialty</label>
                <input
                  value={specialty}
                  onChange={e => setSpecialty(e.target.value)}
                  className="w-full border border-line rounded-xl px-3 py-2 text-sm outline-none"
                />
              </div>
            )}
            {(newRole === 'doctor' || newRole === 'patient') && (
              <div>
                <label className="text-xs text-mute block mb-1">Supervising Senior</label>
                <select value={senior} onChange={e => setSenior(e.target.value)} className="w-full border border-line rounded-xl px-3 py-2 text-sm">
                  {seniors.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                </select>
              </div>
            )}
            {newRole === 'doctor' && (
              <div className="sm:col-span-2">
                <label className="text-xs text-mute block mb-1">Initial Operational PIN (Salted SHA-256)</label>
                <input
                  type="password"
                  value={pin}
                  onChange={e => setPin(e.target.value)}
                  placeholder="4–6 digit PIN"
                  className="w-full border border-line rounded-xl px-3 py-2 text-sm outline-none"
                />
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={creating}
              className="bg-navy text-white rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-50"
            >
              {creating ? 'Provisioning…' : 'Provision Account'}
            </button>
            {onboardMsg && (
              <span className="text-xs text-teal-700 font-medium flex items-center gap-1">
                <CheckCircle2 size={13} /> {onboardMsg}
              </span>
            )}
          </div>
        </form>

        {/* Operational Staff PIN Security Card */}
        <form onSubmit={handleRotatePin} className="card p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <KeyRound size={16} className="text-pink-700" />
              <span>Operational Staff PIN Management</span>
            </div>
            <p className="text-xs text-mute leading-relaxed">
              Operational doctors use their personal 4–6 digit PIN to unlock a 20-minute scoped clinical session directly from a patient's logged-in device. Raw PINs are never stored—only salted SHA-256 hashes (`carelune_pin_v1_`).
            </p>
            <div>
              <label className="text-xs text-mute block mb-1">Select Operational Doctor</label>
              <select value={selDocId} onChange={e => setSelDocId(e.target.value)} className="w-full border border-line rounded-xl px-3 py-2 text-sm">
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>{d.name} ({d.id} · Senior: {d.senior})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-mute block mb-1">New 4–6 Digit PIN</label>
              <input
                type="password"
                value={newPin}
                onChange={e => setNewPin(e.target.value)}
                placeholder="Enter new PIN (min 4 digits)"
                className="w-full border border-line rounded-xl px-3 py-2 text-sm outline-none"
              />
            </div>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button type="submit" className="bg-navy text-white rounded-full px-5 py-2 text-xs font-semibold">
              Rotate Hashed PIN
            </button>
            {pinMsg && (
              <span className="text-xs text-teal-700 font-medium flex items-center gap-1">
                <CheckCircle2 size={13} /> {pinMsg}
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Immutable Audit Trail Table */}
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <ShieldCheck size={16} className="text-teal-700" />
            <span>Immutable Audit Logs ({filteredLogs.length})</span>
          </div>
          <input
            value={filterQ}
            onChange={e => setFilterQ(e.target.value)}
            placeholder="Filter logs by action, user, or patient…"
            className="border border-line rounded-full px-4 py-1.5 text-xs outline-none w-full sm:w-72"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="text-left text-mute border-b border-line">
              <tr>
                {['Action', 'Actor', 'Role', 'Target', 'Details', 'Timestamp'].map(h => (
                  <th key={h} className="py-2.5 px-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map(log => (
                <tr key={log.id} className="border-t border-line hover:bg-bg/50">
                  <td className="py-2.5 px-3 font-semibold text-navy">{log.action}</td>
                  <td className="py-2.5 px-3">{log.actor}</td>
                  <td className="py-2.5 px-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium capitalize ${log.role === 'admin' ? 'bg-teal-light text-teal-700' : 'bg-pink-light text-navy'}`}>
                      {log.role}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-medium">{log.target}</td>
                  <td className="py-2.5 px-3 text-mute">{log.details}</td>
                  <td className="py-2.5 px-3 text-mute whitespace-nowrap">
                    {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Page>
  )
}
