import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { HeartPulse, Lock, Mail, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react'
import { useAuthStore } from '../store/useAuthStore'
import { OFFICIAL_ACCOUNTS, DEFAULT_PASS } from '../data/accounts'

export default function Login() {
  const navigate = useNavigate()
  const { user, role, login, authError, clearError } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [localErr, setLocalErr] = useState('')

  useEffect(() => {
    if (user && role) {
      navigate(`/${role}/dashboard`, { replace: true })
    }
  }, [user, role, navigate])

  const handleSubmit = async e => {
    e.preventDefault()
    setLocalErr('')
    clearError()
    if (!email.trim() || !password) {
      setLocalErr('Please enter your official email and password.')
      return
    }
    setSubmitting(true)
    try {
      const profile = await login(email, password)
      navigate(`/${profile.role}/dashboard`, { replace: true })
    } catch (err) {
      setLocalErr(err?.message || 'Sign-in failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const quickFillAndLogin = async acct => {
    setEmail(acct.email)
    setPassword(acct.password)
    setLocalErr('')
    clearError()
    setSubmitting(true)
    try {
      const profile = await login(acct.email, acct.password)
      navigate(`/${profile.role}/dashboard`, { replace: true })
    } catch (err) {
      setLocalErr(err?.message || 'Sign-in failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const errText = localErr || authError

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-5 card overflow-hidden shadow-lg">
        {/* Left Brand Panel */}
        <div className="md:col-span-2 bg-navy text-white p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-6">
              <span className="w-10 h-10 rounded-full bg-pink grid place-items-center text-navy shrink-0">
                <HeartPulse size={20} />
              </span>
              <div>
                <div className="font-bold text-lg tracking-tight">Carelune</div>
                <div className="text-[11px] text-white/60">Clinical Coordination Portal</div>
              </div>
            </div>
            <h1 className="text-xl font-bold leading-snug mb-3">
              Role-Based Home Care & Clinical Monitoring
            </h1>
            <p className="text-xs text-white/70 leading-relaxed">
              Sign in with your official Carelune credentials. Access is strictly scoped to your clinical role—Super Admin, Senior Medical Professional, Operational Doctor, or Patient.
            </p>
          </div>

          <div className="mt-8 pt-5 border-t border-white/10 space-y-2 text-[11px] text-white/70">
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-teal" />
              <span>Firebase Authentication & RBAC Guards</span>
            </div>
            <div className="text-white/50">Project: care-lune</div>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="md:col-span-3 p-7 sm:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-bold">Official Sign In</h2>
            <p className="text-xs text-mute mt-0.5">Enter your email and password to access your workspace.</p>
          </div>

          {errText && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50/80 text-red-600 px-3.5 py-2.5 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{errText}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-ink block mb-1.5">Official Email</label>
              <div className="flex items-center gap-2.5 border border-line rounded-xl px-3.5 py-2.5 bg-bg/40 focus-within:border-navy">
                <Mail size={15} className="text-mute shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@carelune.com"
                  className="w-full text-sm bg-transparent outline-none"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-ink">Password</label>
                <Link to="/forgot-password" className="text-xs text-teal-700 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="flex items-center gap-2.5 border border-line rounded-xl px-3.5 py-2.5 bg-bg/40 focus-within:border-navy">
                <Lock size={15} className="text-mute shrink-0" />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full text-sm bg-transparent outline-none"
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-navy text-white rounded-full py-2.5 text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-50 transition"
            >
              {submitting ? 'Signing in…' : <>Sign In <ArrowRight size={15} /></>}
            </button>
          </form>

          {/* Official Role Credentials Quick-Sign-In */}
          <div className="mt-6 pt-5 border-t border-line">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-semibold text-ink">Official Role Logins</span>
              <span className="text-[11px] text-mute">Password: <code className="bg-bg px-1.5 py-0.5 rounded">{DEFAULT_PASS}</code></span>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {OFFICIAL_ACCOUNTS.map(acct => (
                <button
                  key={acct.role}
                  type="button"
                  disabled={submitting}
                  onClick={() => quickFillAndLogin(acct)}
                  className="text-left border border-line hover:border-pink hover:bg-pink-light/30 rounded-xl px-3 py-2 transition disabled:opacity-50"
                >
                  <div className="text-xs font-semibold text-ink truncate">{acct.roleLabel}</div>
                  <div className="text-[11px] text-mute truncate">{acct.name} · {acct.email}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
