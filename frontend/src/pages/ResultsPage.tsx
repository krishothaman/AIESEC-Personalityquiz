import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Eye, EyeOff, Info, Sparkles, ArrowRight } from 'lucide-react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { apiRequest } from '../lib/api'
import { ARCHETYPE_NAMES } from '../lib/constants'
import { useAuth } from '../context/AuthContext'

interface ResultsPayload {
  participant_code: string
  preferred_name: string
  profile_mode: 'personality' | 'interests_only'
  computed_archetype: string
  displayed_archetype: string | null
  archetype_hidden: boolean
  archetype_description: string
  archetype_rule_explanation: string
  traits: Array<{
    key: string
    label: string
    raw_score: number
    normalised_score: number
  }>
  conversation_preferences: Record<string, string | null> | null
  selected_interests: string[]
  conversation_strengths: string[]
  disclaimer: string
  subscale_note: string
}

export function ResultsPage() {
  const { token } = useAuth()
  const [data, setData] = useState<ResultsPayload | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)

  const loadResults = () => {
    apiRequest<ResultsPayload>('/api/assessments/results', {}, token)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Results not ready yet.'))
  }

  useEffect(() => {
    if (token) loadResults()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const updateArchetypeDisplay = async (patch: { displayed_archetype?: string; archetype_hidden?: boolean }) => {
    setUpdating(true)
    try {
      await apiRequest('/api/participants/me', { method: 'PATCH', body: JSON.stringify(patch) }, token)
      loadResults()
    } finally {
      setUpdating(false)
    }
  }

  const downloadCardPng = () => {
    if (!data) return
    const canvas = document.createElement('canvas')
    canvas.width = 960
    canvas.height = 560
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = '#F1F0EC'
    ctx.fillRect(0, 0, 960, 560)
    ctx.strokeStyle = '#161A16'
    ctx.lineWidth = 2
    ctx.strokeRect(24, 24, 912, 512)

    ctx.fillStyle = '#94496A'
    ctx.font = '600 18px Geist, sans-serif'
    ctx.fillText('Four of a Kind · An AIESEC dinner', 60, 78)

    ctx.fillStyle = '#161A16'
    ctx.font = '500 46px Geist, sans-serif'
    ctx.fillText(data.preferred_name, 60, 140)

    ctx.font = '400 26px Geist, sans-serif'
    ctx.fillStyle = '#6F3150'
    const label = data.archetype_hidden ? 'Archetype Hidden' : data.displayed_archetype || data.computed_archetype
    ctx.fillText(label, 60, 190)

    ctx.fillStyle = '#161A16'
    ctx.font = '18px Geist, sans-serif'
    ctx.fillText(`Participant ID: ${data.participant_code}`, 60, 232)

    if (data.traits.length > 0) {
      let y = 290
      for (const t of data.traits) {
        ctx.fillStyle = '#161A16'
        ctx.font = '600 18px Geist, sans-serif'
        ctx.fillText(`${t.label}: ${Math.round(t.normalised_score)}%`, 60, y)
        ctx.fillStyle = '#CBCAC2'
        ctx.fillRect(300, y - 16, 460, 18)
        ctx.fillStyle = '#161A16'
        ctx.fillRect(300, y - 16, Math.round((t.normalised_score / 100) * 460), 18)
        y += 42
      }
    } else {
      ctx.fillStyle = '#161A16'
      ctx.font = '600 20px Geist, sans-serif'
      ctx.fillText('Interests-Driven Profile (Personality Scoring Opted Out)', 60, 310)
    }

    ctx.fillStyle = '#4C5A42'
    ctx.font = '600 18px Geist, sans-serif'
    ctx.fillText(`Interests: ${data.selected_interests.join(' · ')}`, 60, 445)

    ctx.fillStyle = '#6F3150'
    ctx.font = '13px Geist, sans-serif'
    ctx.fillText('A conversation card for fun, not a psychological diagnosis.', 60, 502)

    const link = document.createElement('a')
    link.download = `four-of-a-kind-${data.participant_code}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14 text-center space-y-4">
        <div className="bg-paper border border-line rounded-3xl p-8">
          <h1 className="font-display text-2xl font-medium text-ink mb-2">Your Profile Isn’t Ready Yet</h1>
          <p className="text-sm text-ink/75 mb-5">{error}</p>
          <Link
            to="/assessment"
            className="inline-flex items-center gap-2 bg-ink font-mono text-[13px] font-medium text-paper px-5 py-2.5 rounded-xl"
          >
            Complete Questionnaire <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    )
  }

  if (!data) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-ink/70">Loading your café profile…</div>
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 sm:py-14 space-y-8">
      {/* Main Personality / Interests Card */}
      <div className="bg-paper border-2 border-ink/20 rounded-3xl p-7 sm:p-10 shadow-cafe space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-bloom-dark">
              Four of a Kind · {data.participant_code}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink mt-1">
              {data.preferred_name}
            </h1>
            <div className="mt-2 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-moss-tint border border-moss/30">
              <Sparkles className="w-4 h-4 text-bloom-dark" />
              <span className="font-display font-medium text-ink text-base">
                {data.archetype_hidden ? 'Archetype Hidden' : data.displayed_archetype || data.computed_archetype}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadCardPng}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-ink font-mono text-[13px] font-medium text-paper hover:bg-ink-soft"
            >
              <Download className="w-4 h-4" /> Download Card
            </button>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl bg-bloom-dark text-white hover:bg-ink"
            >
              Go to Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <p className="text-ink/85 leading-relaxed">{data.archetype_description}</p>

        {/* Trait Bars (only when personality profiling consented) */}
        {data.profile_mode === 'personality' && data.traits.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-6 pt-2">
            <div className="bg-white rounded-2xl p-5 border border-line space-y-4">
              <h2 className="font-display text-lg font-medium text-ink">Your Three Measured Dimensions</h2>
              {data.traits.map((t) => (
                <div key={t.key} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-ink">
                    <span>{t.label}</span>
                    <span>
                      {t.normalised_score.toFixed(0)}% ({t.raw_score.toFixed(2)} / 5)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-mist overflow-hidden">
                    <div
                      className="h-full bg-ink rounded-full"
                      style={{ width: `${t.normalised_score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl p-5 border border-line h-64">
              <h2 className="font-display text-lg font-medium text-ink mb-2">Profile Visualisation</h2>
              <ResponsiveContainer width="100%" height="82%">
                <BarChart data={data.traits} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis type="category" dataKey="label" width={125} tick={{ fontSize: 12, fill: '#161A16' }} />
                  <Tooltip formatter={(val) => `${Number(val).toFixed(0)}%`} />
                  <Bar dataKey="normalised_score" fill="#94496A" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="bg-moss-tint/70 border border-moss/30 rounded-2xl p-5 text-sm text-ink">
            <strong>Interests-First Profile:</strong> You skipped the personality questions, so we seat you using your interests, conversation style and languages.
          </div>
        )}

        {/* Strengths, Interests, Preferences */}
        <div className="grid md:grid-cols-2 gap-6 pt-2">
          <div className="bg-paper-2 rounded-2xl p-5 border border-line space-y-2.5">
            <h2 className="font-display text-lg font-medium text-ink">Conversation Strengths</h2>
            <ul className="space-y-2 text-sm text-ink/85">
              {data.conversation_strengths.map((s) => (
                <li key={s} className="flex gap-2">
                  <span className="text-bloom font-bold">•</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-paper-2 rounded-2xl p-5 border border-line space-y-3">
            <h2 className="font-display text-lg font-medium text-ink">Selected Interests &amp; Style</h2>
            <div className="flex flex-wrap gap-2">
              {data.selected_interests.map((intLabel) => (
                <span key={intLabel} className="px-3 py-1 rounded-full bg-white border border-line text-xs font-semibold text-ink">
                  {intLabel}
                </span>
              ))}
            </div>
            {data.conversation_preferences && (
              <p className="text-xs text-ink/75">
                Style: {data.conversation_preferences.conversation_depth} · Pace: {data.conversation_preferences.conversation_pace} · Goal:{' '}
                {data.conversation_preferences.event_goal?.replace('_', ' ')}
              </p>
            )}
          </div>
        </div>

        {/* Archetype Controls (Hide or Change) */}
        {data.profile_mode === 'personality' && (
          <div className="pt-4 border-t border-mist flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-ink/80">
              <label htmlFor="archetype-select" className="font-semibold">
                Displayed Archetype:
              </label>
              <select
                id="archetype-select"
                disabled={updating}
                value={data.displayed_archetype || data.computed_archetype}
                onChange={(e) => updateArchetypeDisplay({ displayed_archetype: e.target.value, archetype_hidden: false })}
                className="px-3 py-1.5 rounded-xl border border-line bg-white text-xs font-medium"
              >
                {ARCHETYPE_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              disabled={updating}
              onClick={() => updateArchetypeDisplay({ archetype_hidden: !data.archetype_hidden })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-xl border border-line bg-white hover:bg-paper-2"
            >
              {data.archetype_hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {data.archetype_hidden ? 'Show Archetype' : 'Hide Archetype'}
            </button>
          </div>
        )}

        {/* Transparent Classification & Disclaimers */}
        <div className="bg-white/80 rounded-2xl p-4 border border-line text-xs text-ink/75 space-y-1.5">
          <p className="flex items-start gap-2">
            <Info className="w-4 h-4 text-bloom-dark shrink-0 mt-0.5" />
            <span><strong>How this was classified:</strong> {data.archetype_rule_explanation}</span>
          </p>
          <p>{data.disclaimer}</p>
          <p>{data.subscale_note}</p>
        </div>
      </div>
    </div>
  )
}
