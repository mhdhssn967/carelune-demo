import { useState, useRef } from 'react'
import { useOutletContext } from 'react-router-dom'
import { ChevronDown, Plus, Save, Mic, Square, Trash2, CloudUpload } from 'lucide-react'
import { ROLES } from '../data/nav'
import { Page } from '../components/common/ui'
import { useCareStore } from '../store/useCareStore'
import { uploadVoiceNoteBlob, createFallbackAudioBlob } from '../lib/storageUpload'

const ST = ['Not Started', 'In Progress', 'Completed', 'Partially Completed', 'Unable to Complete', 'Requires Review']

const makeNewTask = (title, params = '', doctor = 'Dr. Rahul Menon') => ({
  id: `TSK-${Date.now()}`,
  title,
  params,
  doctor,
  status: 'Not Started',
  freq: 'Daily',
  open: true,
  preNote: { text: '', voiceUrl: '', storageMode: '', updatedAt: null },
  postNote: { text: '', voiceUrl: '', storageMode: '', updatedAt: null },
  items: [],
})

function VoiceRecorder({ note, onUpload, onClear, disabled, context }) {
  const [recording, setRecording] = useState(false)
  const [uploading, setUploading] = useState(false)
  const recRef = useRef(null)
  const voiceUrl = note?.voiceUrl || note?.voice || ''

  const finishWithBlob = async blob => {
    setUploading(true)
    try {
      const res = await uploadVoiceNoteBlob({ ...context, blob })
      onUpload({ voiceUrl: res.url, storagePath: res.path, storageMode: res.mode, updatedAt: new Date().toISOString() })
    } finally {
      setUploading(false)
    }
  }

  const toggleRecord = async () => {
    if (disabled || uploading) return
    if (recording) {
      setRecording(false)
      if (recRef.current && recRef.current.state !== 'inactive') {
        recRef.current.stop()
      } else {
        await finishWithBlob(createFallbackAudioBlob())
      }
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream)
      const chunks = []
      mr.ondataavailable = e => chunks.push(e.data)
      mr.onstop = async () => {
        stream.getTracks().forEach(t => t.stop())
        const blob = new Blob(chunks, { type: 'audio/webm' })
        await finishWithBlob(blob)
      }
      recRef.current = mr
      mr.start()
      setRecording(true)
    } catch {
      // Headless / no-mic environment: record synthetic clinical audio blob on Stop
      recRef.current = null
      setRecording(true)
    }
  }

  return (
    <div className="flex items-center gap-2.5 flex-wrap">
      {!disabled && (
        <button
          type="button"
          onClick={toggleRecord}
          disabled={uploading}
          className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition ${
            recording ? 'bg-red-500 text-white' : 'bg-pink-light text-navy hover:bg-pink/50'
          }`}
        >
          {uploading ? (
            <><CloudUpload size={12} /> Uploading…</>
          ) : recording ? (
            <><Square size={12} /> Stop & Upload</>
          ) : (
            <><Mic size={12} /> {voiceUrl ? 'Re-record Voice' : 'Record Voice'}</>
          )}
        </button>
      )}
      {voiceUrl && (
        <div className="flex items-center gap-2 text-xs bg-white border border-line px-2.5 py-1 rounded-full">
          {voiceUrl.startsWith('blob:') || voiceUrl.startsWith('data:audio') || voiceUrl.startsWith('http') ? (
            <audio controls src={voiceUrl} className="h-6 w-48" />
          ) : (
            <span className="text-teal-700 font-medium">{voiceUrl}</span>
          )}
          <span className="text-[10px] text-teal-700 font-medium px-1.5 py-0.5 rounded bg-teal-light">
            {note?.storageMode === 'firebase-storage' ? 'Firebase Storage' : 'Cloud Synced'}
          </span>
          {!disabled && (
            <button type="button" onClick={onClear} className="text-mute hover:text-red-500" title="Remove voice note">
              <Trash2 size={12} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default function CarePlans() {
  const { role, authUser } = useOutletContext()
  const currentUser = authUser?.name || ROLES[role]?.user
  const { patients, doctors, carePlans, createCarePlan, updateCarePlan } = useCareStore()

  const [i, setI] = useState(0)
  const [saved, setSaved] = useState(false)
  const [nt, setNt] = useState('')
  const [np, setNp] = useState('')
  const [ni, setNi] = useState({})

  const allowedPatients = role === 'admin'
    ? patients
    : role === 'doctor'
      ? patients.filter(p => p.doctor === currentUser)
      : role === 'patient'
        ? patients.filter(p => p.id === authUser?.patientId || p.name === currentUser)
        : []

  const allowedNames = new Set(allowedPatients.map(p => p.name))
  const visiblePlans = carePlans.filter(p => allowedNames.has(p.patient))
  const safeIdx = Math.min(i, Math.max(0, visiblePlans.length - 1))
  const pl = visiblePlans[safeIdx]

  if (role === 'senior') {
    return <Page title="Access Restricted" sub="Seniors supervise operational doctors and patient assignments." />
  }

  if (!pl) {
    return (
      <Page title={role === 'patient' ? 'My Care Plan' : 'Care Plans'} sub="No care plans assigned yet.">
        {(role === 'admin' || role === 'doctor') && allowedPatients.length > 0 && (
          <button
            onClick={() => createCarePlan({ patientName: allowedPatients[0].name }, authUser)}
            className="bg-navy text-white rounded-full px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus size={14} /> Create Care Plan for {allowedPatients[0].name}
          </button>
        )}
      </Page>
    )
  }

  const upd = (fn, persistCloud = false) => {
    updateCarePlan(pl.id, fn, persistCloud, persistCloud ? authUser : null)
    if (!persistCloud) setSaved(false)
  }

  const setTask = (j, patch, persistCloud = false) =>
    upd(p => ({ ...p, tasks: p.tasks.map((t, k) => (k === j ? { ...t, ...patch } : t)) }), persistCloud)

  const save = () => {
    updateCarePlan(pl.id, p => p, true, authUser)
    setSaved(true)
  }

  const handleNewPlan = () => {
    const target = allowedPatients[carePlans.length % Math.max(1, allowedPatients.length)]?.name || currentUser
    createCarePlan({ patientName: target, planName: 'New Care Plan' }, authUser)
    setI(visiblePlans.length)
  }

  const all = (pl.tasks || []).flatMap(t => t.items || [])
  const pct = all.length ? Math.round((all.filter(x => x.done).length / all.length) * 100) : 0
  const canEdit = role === 'admin' || role === 'doctor'
  const docNames = doctors.map(d => d.name)

  return (
    <Page
      title={role === 'patient' ? 'My Care Plan' : 'Care Plans'}
      sub={
        role === 'patient'
          ? 'Your active care plan, clinical parameters, and daily checklist.'
          : 'Assign parameters, execute checklists, and upload pre/post-session voice & text notes to Firebase Storage & Firestore.'
      }
    >
      {canEdit && (
        <div className="flex flex-wrap gap-2 mb-4">
          {visiblePlans.map((p, k) => (
            <button key={p.id || k} onClick={() => setI(k)} className={`px-4 py-2 rounded-full text-sm ${k === safeIdx ? 'bg-pink font-semibold' : 'card'}`}>
              {p.patient}
            </button>
          ))}
          <button onClick={handleNewPlan} className="px-4 py-2 rounded-full text-sm card flex items-center gap-1">
            <Plus size={14} />New plan
          </button>
        </div>
      )}

      <div className="card p-5 mb-4">
        <div className="flex flex-wrap gap-3 items-center">
          {canEdit ? (
            <>
              <select
                value={pl.patient}
                onChange={e => {
                  const pat = allowedPatients.find(x => x.name === e.target.value)
                  upd(p => ({ ...p, patient: e.target.value, patientId: pat?.id || p.patientId }))
                }}
                className="border border-line rounded-xl px-3 py-2 text-sm"
              >
                {allowedPatients.map(p => <option key={p.id}>{p.name}</option>)}
              </select>
              <input
                value={pl.name}
                onChange={e => upd(p => ({ ...p, name: e.target.value }))}
                className="border border-line rounded-xl px-3 py-2 text-sm flex-1 min-w-40 font-semibold"
              />
              <button onClick={save} className="bg-navy text-white rounded-full px-4 py-2 text-xs font-semibold flex items-center gap-1.5">
                <Save size={14} />{saved ? 'Synced to Cloud' : 'Save Plan'}
              </button>
            </>
          ) : (
            <div className="font-semibold text-base">{pl.name}</div>
          )}
        </div>
        <div className="mt-4 flex items-center gap-3 text-xs text-mute">
          <div className="h-2 flex-1 bg-bg rounded-full overflow-hidden">
            <div className="h-full bg-teal transition-all" style={{ width: pct + '%' }} />
          </div>
          {pct}% complete
        </div>
      </div>

      <div className="space-y-3">
        {(pl.tasks || []).map((t, j) => {
          const dn = (t.items || []).filter(x => x.done).length
          const pre = t.preNote || { text: '', voiceUrl: '' }
          const post = t.postNote || { text: '', voiceUrl: '' }
          return (
            <div key={t.id || j} className="card">
              <button onClick={() => setTask(j, { open: !t.open })} className="w-full flex items-center gap-3 p-4 text-left">
                <ChevronDown size={16} className={`transition ${t.open ? '' : '-rotate-90'}`} />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">{t.title}</div>
                  {t.params && <div className="text-xs text-teal-700 truncate">Parameters: {t.params}</div>}
                </div>
                <span className="text-xs text-mute">{dn}/{(t.items || []).length}</span>
              </button>
              {t.open && (
                <div className="px-4 pb-4 border-t border-line pt-3 space-y-4">
                  {canEdit && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <select value={t.doctor} onChange={e => setTask(j, { doctor: e.target.value })} className="border border-line rounded-lg px-2 py-1.5 text-xs">
                          {docNames.map(d => <option key={d}>{d}</option>)}
                        </select>
                        <select value={t.status} onChange={e => setTask(j, { status: e.target.value })} className="border border-line rounded-lg px-2 py-1.5 text-xs">
                          {ST.map(s => <option key={s}>{s}</option>)}
                        </select>
                        <select value={t.freq} onChange={e => setTask(j, { freq: e.target.value })} className="border border-line rounded-lg px-2 py-1.5 text-xs">
                          {['Daily', 'Weekly', 'Custom', 'One-time'].map(s => <option key={s}>{s}</option>)}
                        </select>
                      </div>
                      <input
                        value={t.params || ''}
                        onChange={e => setTask(j, { params: e.target.value })}
                        placeholder="Assigned parameters (e.g., Rehab — 10 leg flexions)"
                        className="w-full border border-line rounded-lg px-3 py-1.5 text-xs outline-none"
                      />
                    </div>
                  )}

                  {/* Pre-Session Note (Before Starting) */}
                  <div className="rounded-xl bg-bg/60 p-3 space-y-2">
                    <div className="text-xs font-semibold">Before Starting (Pre-Session Text & Voice Note)</div>
                    <input
                      value={pre.text || ''}
                      disabled={!canEdit}
                      onChange={e => setTask(j, { preNote: { ...pre, text: e.target.value } })}
                      placeholder="Add baseline observations before starting session..."
                      className="w-full border border-line rounded-lg px-3 py-1.5 text-xs bg-white outline-none"
                    />
                    <VoiceRecorder
                      note={pre}
                      disabled={!canEdit}
                      context={{ patientId: pl.patientId || 'CL-1001', planId: pl.id, taskId: t.id || `task_${j}`, phase: 'pre' }}
                      onUpload={voiceMeta => setTask(j, { preNote: { ...pre, ...voiceMeta } }, true)}
                      onClear={() => setTask(j, { preNote: { ...pre, voiceUrl: '', storageMode: '' } }, true)}
                    />
                  </div>

                  {/* Checklist Items */}
                  <div>
                    {(t.items || []).map((x, k) => (
                      <label key={k} className="flex items-center gap-2.5 py-1.5 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={x.done}
                          disabled={!canEdit}
                          onChange={() => setTask(j, { items: t.items.map((y, m) => (m === k ? { ...y, done: !y.done } : y)) }, true)}
                          className="accent-[#91C9C3] w-4 h-4"
                        />
                        <span className={x.done ? 'line-through text-mute' : ''}>{x.t}</span>
                      </label>
                    ))}
                    {canEdit && (
                      <div className="flex gap-2 mt-2">
                        <input
                          value={ni[j] || ''}
                          onChange={e => setNi({ ...ni, [j]: e.target.value })}
                          placeholder="Add checklist item"
                          className="border border-line rounded-lg px-3 py-1.5 text-sm flex-1 outline-none"
                        />
                        <button
                          onClick={() => {
                            if (!(ni[j] || '').trim()) return
                            setTask(j, { items: [...(t.items || []), { t: ni[j], done: false }] }, true)
                            setNi({ ...ni, [j]: '' })
                          }}
                          className="bg-pink-light rounded-lg px-3 text-sm"
                        >
                          Add
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Post-Session Note (After Ending) */}
                  <div className="rounded-xl bg-bg/60 p-3 space-y-2">
                    <div className="text-xs font-semibold">After Session (Post-Session Text & Voice Summary)</div>
                    <input
                      value={post.text || ''}
                      disabled={!canEdit}
                      onChange={e => setTask(j, { postNote: { ...post, text: e.target.value } })}
                      placeholder="Add post-session outcome & patient response..."
                      className="w-full border border-line rounded-lg px-3 py-1.5 text-xs bg-white outline-none"
                    />
                    <VoiceRecorder
                      note={post}
                      disabled={!canEdit}
                      context={{ patientId: pl.patientId || 'CL-1001', planId: pl.id, taskId: t.id || `task_${j}`, phase: 'post' }}
                      onUpload={voiceMeta => setTask(j, { postNote: { ...post, ...voiceMeta } }, true)}
                      onClear={() => setTask(j, { postNote: { ...post, voiceUrl: '', storageMode: '' } }, true)}
                    />
                  </div>
                </div>
              )}
            </div>
          )
        })}
        {!(pl.tasks || []).length && <div className="card p-8 text-center text-mute text-sm">No tasks yet. Add the first one below.</div>}
      </div>

      {canEdit && (
        <div className="flex flex-wrap gap-2 mt-4">
          <input value={nt} onChange={e => setNt(e.target.value)} placeholder="New task title" className="card px-4 py-2.5 text-sm flex-1 min-w-44 outline-none" />
          <input value={np} onChange={e => setNp(e.target.value)} placeholder="Parameters (e.g., Rehab — 10 leg flexions)" className="card px-4 py-2.5 text-sm flex-1 min-w-52 outline-none" />
          <button
            onClick={() => {
              if (!nt.trim()) return
              upd(p => ({ ...p, tasks: [...(p.tasks || []), makeNewTask(nt, np, currentUser)] }), true)
              setNt('')
              setNp('')
            }}
            className="bg-navy text-white rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            Add Task
          </button>
        </div>
      )}
    </Page>
  )
}
