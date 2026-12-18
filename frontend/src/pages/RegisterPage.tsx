import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Sparkles } from 'lucide-react'
import { apiRequest, parseEmailList } from '../lib/api'
import { LANGUAGE_OPTIONS } from '../lib/constants'
import { useAuth } from '../context/AuthContext'

export function RegisterPage() {
  const { token, user, participant, refreshMe } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [preferredName, setPreferredName] = useState('')
  const [email, setEmail] = useState(user?.email || '')
  const [organisation, setOrganisation] = useState('')
  const [companions, setCompanions] = useState('')
  const [languages, setLanguages] = useState<string[]>(['English'])
  const [is18Plus, setIs18Plus] = useState(false)
  const [codeOfConduct, setCodeOfConduct] = useState(false)
  const [consentProfiling, setConsentProfiling] = useState(true)
  const [consentShareInterests, setConsentShareInterests] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  React.useEffect(() => {
    if (user?.role === 'organiser' || user?.role === 'admin') {
      navigate('/admin', { replace: true })
    } else if (participant) {
      navigate(participant.payment_submitted ? '/assessment' : '/payment', { replace: true })
    }
  }, [user, participant, navigate])

  const toggleLanguage = (lang: string) => {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((item) => item !== lang) : [...prev, lang]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (languages.length === 0) {
      setError('Please select at least one preferred conversation language.')
      return
    }
    if (!is18Plus || !codeOfConduct) {
      setError('Please confirm that you are 18+ and accept the Event Code of Conduct.')
      return
    }
    setSubmitting(true)
    try {
      await apiRequest(
        '/api/participants/register',
        {
          method: 'POST',
          body: JSON.stringify({
            full_name: fullName,
            preferred_name: preferredName,
            email: email || user?.email,
            is_18_plus: is18Plus,
            organisation: organisation || null,
            preferred_languages: languages,
            code_of_conduct_accepted: codeOfConduct,
            consent_personality_profiling: consentProfiling,
            consent_share_interests: consentShareInterests,
            companion_emails: parseEmailList(companions),
          }),
        },
        token
      )
      await refreshMe()
      navigate('/payment')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete registration.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-paper border border-line rounded-3xl p-7 sm:p-10 shadow-cafe space-y-6">
        <div>
          <span className="text-xs label-caps text-claret-dark">
            Step 1: Your Details
          </span>
          <h1 className="font-display text-3xl font-medium text-ink mt-1">
            Participant Registration
          </h1>
          <p className="text-sm text-ink/75 mt-1">
            Tell us who you are and how we may use your data. You’ll get an event ID (like AIE001) when you submit.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="full-name" className="block text-sm font-medium text-ink mb-1">
                Full name *
              </label>
              <input
                id="full-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Maya Kulkarni"
                className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-white text-sm"
              />
            </div>

            <div>
              <label htmlFor="preferred-name" className="block text-sm font-medium text-ink mb-1">
                Preferred display name *
              </label>
              <input
                id="preferred-name"
                type="text"
                required
                value={preferredName}
                onChange={(e) => setPreferredName(e.target.value)}
                placeholder="Shown to your tablemates"
                className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-white text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-ink mb-1">
                Email address *
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-white text-sm"
              />
            </div>

            <div>
              <label htmlFor="organisation" className="block text-sm font-medium text-ink mb-1">
                College or organisation (optional)
              </label>
              <input
                id="organisation"
                type="text"
                value={organisation}
                onChange={(e) => setOrganisation(e.target.value)}
                placeholder="University, company, or community"
                className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-white text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="companions" className="block text-sm font-medium text-ink mb-1">
              Coming with friends? Their emails (optional)
            </label>
            <input
              id="companions"
              type="text"
              value={companions}
              onChange={(e) => setCompanions(e.target.value)}
              placeholder="friend@example.com, another@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-white text-sm"
            />
            <p className="text-xs text-ink/60 mt-1">
              We'll seat you at different tables so everyone meets someone new.
            </p>
          </div>

          <div>
            <span className="block text-sm font-medium text-ink mb-2">
              Preferred conversation languages * (select all that you’re comfortable chatting in)
            </span>
            <div className="flex flex-wrap gap-2">
              {LANGUAGE_OPTIONS.map((lang) => {
                const selected = languages.includes(lang)
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleLanguage(lang)}
                    aria-pressed={selected}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                      selected
                        ? 'bg-bottle text-paper border-ink'
                        : 'bg-white text-ink border-line hover:bg-paper-2'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                    {lang}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-mist">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={is18Plus}
                onChange={(e) => setIs18Plus(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-line text-ink"
                required
              />
              <span className="text-sm text-ink">
                <strong>I confirm that I am at least 18 years old *</strong> (Four of a Kind is an 18+ event)
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={codeOfConduct}
                onChange={(e) => setCodeOfConduct(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-line text-ink"
                required
              />
              <span className="text-sm text-ink">
                <strong>I agree to the Event Code of Conduct *</strong> I’ll treat everyone with respect, and I understand this event is for friendship and cultural exchange.{' '}
                <Link to="/privacy#conduct" className="text-claret-dark underline">
                  Read full Code
                </Link>
              </span>
            </label>

            <div className="bg-bottle-tint/70 border border-bottle/30 rounded-2xl p-4 space-y-3">
              <p className="text-xs label-caps text-ink flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-claret-dark" /> Optional Consent Preferences
              </p>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentProfiling}
                  onChange={(e) => setConsentProfiling(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-line text-ink"
                />
                <span className="text-sm text-ink/90">
                  <strong>Answer the personality questions (optional):</strong> 12 short Mini-IPIP questions give you a personality card and let us use personality when we seat you. If you leave this unticked, you skip the questions and we seat you on interests and conversation preferences only.
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentShareInterests}
                  onChange={(e) => setConsentShareInterests(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-line text-ink"
                />
                <span className="text-sm text-ink/90">
                  <strong>Show my tablemates the interests we share (optional)</strong>
                </span>
              </label>
            </div>
          </div>

          {error && (
            <div role="alert" className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-bottle label-caps text-[13px] font-medium text-paper py-3.5 rounded-2xl hover:bg-bottle-dark transition-colors disabled:opacity-60"
          >
            {submitting ? 'Registering…' : 'Complete Registration & Continue'}
          </button>
        </form>
      </div>
    </div>
  )
}
