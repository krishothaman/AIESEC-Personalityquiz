import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KeyRound, Mail, Shield } from 'lucide-react'
import { homePath, useAuth } from '../context/AuthContext'
import { EVENT_CANCELLED } from '../lib/constants'
import { isDevLocalAuth } from '../lib/supabase'
import { Turnstile, turnstileSiteKey } from '../components/Turnstile'

const needsCaptcha = Boolean(turnstileSiteKey) && !isDevLocalAuth

export function AuthPage() {
  const { signInWithPassword, signUpWithPassword, sendMagicLink, devSignIn, user, participant } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState<'signin' | 'signup' | 'magic'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  // A token works once, so the check is remounted after every attempt
  const [captchaRun, setCaptchaRun] = useState(0)

  React.useEffect(() => {
    if (user) {
      navigate(homePath(user, participant), { replace: true })
    }
  }, [user, participant, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setStatusMsg(null)
    setSubmitting(true)
    const token = captchaToken ?? undefined
    try {
      if (mode === 'signin') {
        await signInWithPassword(email, password, token)
      } else if (mode === 'signup') {
        const msg = await signUpWithPassword(email, password, token)
        if (msg) setStatusMsg(msg)
      } else {
        await sendMagicLink(email, token)
        setStatusMsg('Sign-in link sent. Check your inbox.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.')
    } finally {
      setSubmitting(false)
      if (needsCaptcha) {
        setCaptchaToken(null)
        setCaptchaRun((n) => n + 1)
      }
    }
  }

  return (
    <div className="max-w-[400px] mx-auto px-5 py-14 sm:py-20">
      <div className="space-y-7">
        <div className="space-y-2">
          <h1 className="font-display text-4xl font-medium text-ink">
            {EVENT_CANCELLED ? 'Organiser sign-in' : 'Take your seat'}
          </h1>
          <p className="text-[15px] text-ink/70">
            {EVENT_CANCELLED
              ? 'The event is cancelled. Only organisers can sign in to manage refunds.'
              : 'Sign in to register for Four of a Kind or see your table.'}
          </p>
        </div>

        <div className="grid grid-flow-col auto-cols-fr border-b border-line text-[13px]" role="tablist" aria-label="How to sign in">
          {(['signin', 'signup', 'magic'] as const).filter((tab) => !(EVENT_CANCELLED && tab === 'signup')).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={mode === tab}
              onClick={() => {
                setMode(tab)
                setError(null)
                setStatusMsg(null)
              }}
              className={`py-2.5 -mb-px border-b-2 transition-colors ${
                mode === tab ? 'border-ink text-ink font-medium' : 'border-transparent text-ink/60 hover:text-ink'
              }`}
            >
              {tab === 'signin' ? 'Sign in' : tab === 'signup' ? 'Create account' : 'Email link'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="auth-email" className="block text-sm font-medium text-ink mb-1.5">
              Email address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-claret absolute left-3.5 top-3.5" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 border border-line bg-white text-[15px] focus:border-ink focus:outline-none"
              />
            </div>
          </div>

          {mode !== 'magic' && !isDevLocalAuth && (
            <div>
              <label htmlFor="auth-password" className="block text-sm font-medium text-ink mb-1.5">
                Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-claret absolute left-3.5 top-3.5" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-10 pr-4 py-2.5 border border-line bg-white text-[15px] focus:border-ink focus:outline-none"
                />
              </div>
            </div>
          )}

          {error && (
            <div role="alert" className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
              {error}
            </div>
          )}

          {statusMsg && (
            <div className="text-xs text-ink bg-bottle-tint border border-bottle/30 rounded-xl px-3.5 py-2.5">
              {statusMsg}
            </div>
          )}

          {needsCaptcha && (
            <div className="space-y-1.5">
              <Turnstile key={captchaRun} onToken={setCaptchaToken} />
              {!captchaToken && !submitting && (
                <p className="text-xs text-ink/60">
                  Waiting for the security check. If it doesn't appear, turn off any ad blocker and reload the page.
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || (needsCaptcha && !captchaToken)}
            className="btn-primary w-full py-3.5"
          >
            {submitting
              ? 'Please wait…'
              : mode === 'signin'
              ? 'Sign in'
              : mode === 'signup'
              ? 'Create account'
              : 'Email me a sign-in link'}
          </button>
        </form>

        {isDevLocalAuth && (
          <div className="pt-5 border-t border-line space-y-2.5">
            <p className="text-xs text-ink/55 label-caps">
              Local Dev Test Mode
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => devSignIn(email || 'participant.demo@example.com', 'participant')}
                className="btn-ghost text-xs"
              >
                Quick Participant Sign-in
              </button>
              <button
                type="button"
                onClick={() => devSignIn('organiser@aiesec.example.com', 'organiser')}
                className="btn-ghost text-xs"
              >
                <Shield className="w-3.5 h-3.5" /> Organiser Sign-in
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
