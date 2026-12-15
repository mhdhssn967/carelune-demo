import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mail, CheckCircle2, AlertCircle } from 'lucide-react'
import { useAuthStore } from '../store/useAuthStore'

export default function ForgotPassword() {
  const { resetPassword } = useAuthStore()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    setErr('')
    if (!email.trim()) {
      setErr('Please enter your registered email address.')
      return
    }
    setLoading(true)
    try {
      await resetPassword(email)
      setSent(true)
    } catch (error) {
      setErr(error?.message || 'Unable to send reset email.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg grid place-items-center p-4">
      <div className="card p-7 w-full max-w-md shadow-sm">
        <Link to="/login" className="text-xs text-mute flex items-center gap-1 mb-4 hover:text-ink">
          <ArrowLeft size={13} /> Back to Sign In
        </Link>

        <h1 className="text-lg font-bold mb-1">Reset Password</h1>
        <p className="text-xs text-mute mb-5">
          Enter your Carelune email address and we will send a Firebase password reset link.
        </p>

        {sent ? (
          <div className="rounded-2xl bg-teal-light/70 border border-teal p-4 text-xs text-teal-700 flex items-start gap-2.5">
            <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold mb-0.5">Reset link sent</div>
              <div>Check <b>{email}</b> for instructions to reset your password.</div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {err && (
              <div className="rounded-xl border border-red-200 bg-red-50 text-red-600 px-3 py-2 text-xs flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                <span>{err}</span>
              </div>
            )}
            <div>
              <label className="text-xs font-medium block mb-1.5">Email Address</label>
              <div className="flex items-center gap-2 border border-line rounded-xl px-3.5 py-2.5 bg-bg/40">
                <Mail size={15} className="text-mute" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@carelune.com"
                  className="w-full text-sm bg-transparent outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-navy text-white rounded-full py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {loading ? 'Sending…' : 'Send Reset Link'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
