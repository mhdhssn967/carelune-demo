import { useState, useEffect } from 'react'
import { FileCheck2, Printer, Save, CheckCircle2 } from 'lucide-react'
import { ASSESSMENT_FORMS } from '../../data/assessmentForms'
import { useCareStore } from '../../store/useCareStore'

export default function AssessmentPanel({ patient, role, authUser }) {
  const { assessments, saveAssessment } = useCareStore()
  const [activeId, setActiveId] = useState(ASSESSMENT_FORMS[0].id)
  const [values, setValues] = useState({})
  const [savedMsg, setSavedMsg] = useState('')

  const form = ASSESSMENT_FORMS.find(f => f.id === activeId) || ASSESSMENT_FORMS[0]
  const existing = assessments.find(a => a.patientId === patient.id && a.formId === form.id)
  const canEdit = role === 'admin' || role === 'doctor' || role === 'senior'

  useEffect(() => {
    const initial = {}
    form.sections.forEach(sec => {
      sec.fields.forEach(f => {
        if (existing?.values?.[f.key] !== undefined) {
          initial[f.key] = existing.values[f.key]
        } else if (f.autofill && patient[f.autofill] !== undefined) {
          initial[f.key] = String(patient[f.autofill])
        } else if (f.type === 'checkboxes') {
          initial[f.key] = []
        } else {
          initial[f.key] = ''
        }
      })
    })
    setValues(initial)
    setSavedMsg('')
  }, [activeId, patient.id, existing?.updatedAt])

  const setField = (key, val) => setValues(prev => ({ ...prev, [key]: val }))

  const toggleCheckbox = (key, option) => {
    const cur = Array.isArray(values[key]) ? values[key] : []
    const next = cur.includes(option) ? cur.filter(x => x !== option) : [...cur, option]
    setField(key, next)
  }

  const handleSave = e => {
    e.preventDefault()
    saveAssessment(
      {
        patientId: patient.id,
        patientName: patient.name,
        formId: form.id,
        formTitle: form.title,
        values,
      },
      authUser
    )
    setSavedMsg('Saved to Cloud Firestore')
    setTimeout(() => setSavedMsg(''), 3000)
  }

  return (
    <div className="space-y-4">
      {/* Form Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {ASSESSMENT_FORMS.map(f => {
          const isSaved = assessments.some(a => a.patientId === patient.id && a.formId === f.id)
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setActiveId(f.id)}
              className={`px-3.5 py-2 rounded-full text-xs font-medium flex items-center gap-1.5 transition ${
                f.id === activeId ? 'bg-navy text-white' : 'card hover:bg-bg/60'
              }`}
            >
              <FileCheck2 size={13} />
              <span>{f.title}</span>
              {isSaved && <span className="w-2 h-2 rounded-full bg-teal" title="Saved" />}
            </button>
          )
        })}
      </div>

      {/* Form Header & Actions */}
      <form onSubmit={handleSave} className="card p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
          <div>
            <div className="font-bold text-base">{form.title}</div>
            <div className="text-xs text-mute">
              {form.subtitle} · Source: {form.source}
              {existing?.updatedAt && (
                <span className="text-teal-700 ml-2">
                  · Last saved {new Date(existing.updatedAt).toLocaleString()} by {existing.updatedBy}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="border border-line rounded-full px-3.5 py-2 text-xs font-medium flex items-center gap-1.5 hover:bg-bg/60"
            >
              <Printer size={13} /> Print / PDF
            </button>
            {canEdit && (
              <button
                type="submit"
                className="bg-navy text-white rounded-full px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
              >
                <Save size={13} /> Save Assessment
              </button>
            )}
          </div>
        </div>

        {savedMsg && (
          <div className="rounded-xl bg-teal-light border border-teal px-3.5 py-2 text-xs text-teal-700 font-medium flex items-center gap-1.5">
            <CheckCircle2 size={14} /> {savedMsg}
          </div>
        )}

        {/* Form Sections */}
        <div className="space-y-6">
          {form.sections.map(sec => (
            <div key={sec.title} className="rounded-2xl bg-bg/50 p-4 space-y-3">
              <div className="text-xs font-bold text-navy uppercase tracking-wide">{sec.title}</div>
              <div className="grid sm:grid-cols-2 gap-3">
                {sec.fields.map(f => {
                  const isWide = f.type === 'textarea' || f.type === 'checkboxes'
                  return (
                    <div key={f.key} className={isWide ? 'sm:col-span-2' : ''}>
                      <label className="text-xs text-mute block mb-1">{f.label}</label>
                      {f.type === 'textarea' ? (
                        <textarea
                          rows={2}
                          disabled={!canEdit}
                          value={values[f.key] || ''}
                          onChange={e => setField(f.key, e.target.value)}
                          placeholder={f.placeholder || ''}
                          className="w-full border border-line rounded-xl px-3 py-2 text-xs bg-white outline-none"
                        />
                      ) : f.type === 'select' ? (
                        <select
                          disabled={!canEdit}
                          value={values[f.key] || ''}
                          onChange={e => setField(f.key, e.target.value)}
                          className="w-full border border-line rounded-xl px-3 py-2 text-xs bg-white outline-none"
                        >
                          <option value="">Select…</option>
                          {f.options.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : f.type === 'checkboxes' ? (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {f.options.map(opt => {
                            const checked = Array.isArray(values[f.key]) && values[f.key].includes(opt)
                            return (
                              <label
                                key={opt}
                                className={`px-3 py-1.5 rounded-full text-xs border cursor-pointer flex items-center gap-1.5 ${
                                  checked ? 'bg-teal-light border-teal text-teal-700 font-medium' : 'bg-white border-line text-ink'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  disabled={!canEdit}
                                  checked={checked}
                                  onChange={() => toggleCheckbox(f.key, opt)}
                                  className="accent-[#91C9C3]"
                                />
                                {opt}
                              </label>
                            )
                          })}
                        </div>
                      ) : (
                        <input
                          type={f.type || 'text'}
                          disabled={!canEdit}
                          value={values[f.key] || ''}
                          onChange={e => setField(f.key, e.target.value)}
                          placeholder={f.placeholder || ''}
                          className="w-full border border-line rounded-xl px-3 py-2 text-xs bg-white outline-none"
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </form>
    </div>
  )
}
