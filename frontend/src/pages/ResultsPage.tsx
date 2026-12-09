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

  const downloadCardPng = async () => {
    if (!data) return
    // Make sure the canvas draws in Cormorant, not the fallback serif.
    await Promise.all([
      document.fonts.load('500 64px "Cormorant Garamond"'),
      document.fonts.load('italic 500 30px "Cormorant Garamond"'),
    ]).catch(() => undefined)

    const W = 960
    const H = 600
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const IVORY = '#F5F0E6'
    const INK = '#1E1B16'
    const BOTTLE = '#1F3A2E'
    const CLARET = '#5E1A24'
    const GOLD = '#A88A4F'
    const serif = '"Cormorant Garamond", Georgia, serif'
    const sans = 'Geist, system-ui, sans-serif'

    // Card stock and its engraved double rule.
    ctx.fillStyle = IVORY
    ctx.fillRect(0, 0, W, H)
    ctx.strokeStyle = BOTTLE
    ctx.lineWidth = 2
    ctx.strokeRect(22, 22, W - 44, H - 44)
    ctx.strokeStyle = GOLD
    ctx.lineWidth = 1
    ctx.strokeRect(32.5, 32.5, W - 65, H - 65)

    ctx.textAlign = 'center'
    const spaced = (text: string, y: number, size: number, color: string) => {
      ctx.font = `500 ${size}px ${sans}`
      ctx.fillStyle = color
      ctx.letterSpacing = `${size * 0.22}px`
      ctx.fillText(text.toUpperCase(), W / 2, y)
      ctx.letterSpacing = '0px'
    }
    const diamond = (x: number, y: number, r: number) => {
      ctx.beginPath()
      ctx.moveTo(x, y - r)
      ctx.lineTo(x + r * 0.72, y)
      ctx.lineTo(x, y + r)
      ctx.lineTo(x - r * 0.72, y)
      ctx.closePath()
      ctx.fill()
    }
    const ornament = (y: number, half: number) => {
      ctx.fillStyle = GOLD
      ctx.fillRect(W / 2 - half, y, half - 16, 1)
      ctx.fillRect(W / 2 + 16, y, half - 16, 1)
      diamond(W / 2, y + 0.5, 6)
    }

    spaced('Four of a Kind · An AIESEC dinner', 92, 14, CLARET)
    ornament(118, 150)

    ctx.fillStyle = INK
    ctx.font = `500 64px ${serif}`
    ctx.fillText(data.preferred_name, W / 2, 196)

    const label = data.archetype_hidden ? 'Archetype hidden' : data.displayed_archetype || data.computed_archetype
    ctx.fillStyle = BOTTLE
    ctx.font = `italic 500 34px ${serif}`
    ctx.fillText(label, W / 2, 244)

    if (data.traits.length > 0) {
      let y = 312
      ctx.textAlign = 'left'
      for (const t of data.traits) {
        ctx.fillStyle = INK
        ctx.font = `500 13px ${sans}`
        ctx.letterSpacing = '2px'
        ctx.fillText(t.label.toUpperCase(), 200, y)
        ctx.letterSpacing = '0px'
        ctx.textAlign = 'right'
        ctx.font = `italic 500 24px ${serif}`
        ctx.fillText(`${Math.round(t.normalised_score)}`, 760, y + 2)
        ctx.textAlign = 'left'
        ctx.fillStyle = '#D4C9B3'
        ctx.fillRect(200, y + 12, 560, 1)
        ctx.fillStyle = BOTTLE
        const w = Math.round((t.normalised_score / 100) * 560)
        ctx.fillRect(200, y + 11.5, w, 2)
        ctx.fillRect(200 + w, y + 7, 1, 11)
        y += 50
      }
      ctx.textAlign = 'center'
    } else {
      ctx.fillStyle = INK
      ctx.font = `italic 500 26px ${serif}`
      ctx.fillText('An interests-led profile', W / 2, 340)
    }

    ornament(470, 110)
    ctx.fillStyle = INK
    ctx.font = `400 17px ${sans}`
    ctx.fillText(data.selected_interests.join('  ·  '), W / 2, 506)

    spaced(`Guest ${data.participant_code}  ·  A conversation card, not a diagnosis`, 548, 10, 'rgba(30,27,22,0.6)')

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
            className="inline-flex items-center gap-2 bg-bottle label-caps text-[13px] font-medium text-paper px-5 py-2.5 rounded-xl"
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
            <span className="text-xs label-caps text-claret-dark">
              Four of a Kind · {data.participant_code}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink mt-1">
              {data.preferred_name}
            </h1>
            <div className="mt-2 inline-flex items-center gap-2 px-3.5 py-1.5 bg-bottle-tint border border-bottle/30">
              <Sparkles className="w-4 h-4 text-claret-dark" />
              <span className="font-display font-medium text-ink text-base">
                {data.archetype_hidden ? 'Archetype Hidden' : data.displayed_archetype || data.computed_archetype}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadCardPng}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-bottle label-caps text-[13px] font-medium text-paper hover:bg-bottle-dark"
            >
              <Download className="w-4 h-4" /> Download Card
            </button>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl bg-claret-dark text-white hover:bg-bottle"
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
                  <div className="meter mt-2">
                    <span style={{ width: `${t.normalised_score}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl p-5 border border-line h-64">
              <h2 className="font-display text-lg font-medium text-ink mb-2">Profile Visualisation</h2>
              <ResponsiveContainer width="100%" height="82%">
                <BarChart data={data.traits} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis type="category" dataKey="label" width={125} tick={{ fontSize: 12, fill: '#1E1B16' }} />
                  <Tooltip formatter={(val) => `${Number(val).toFixed(0)}%`} />
                  <Bar dataKey="normalised_score" fill="#1F3A2E" barSize={6} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="bg-bottle-tint/70 border border-bottle/30 rounded-2xl p-5 text-sm text-ink">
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
                  <span className="text-claret font-bold">•</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-paper-2 rounded-2xl p-5 border border-line space-y-3">
            <h2 className="font-display text-lg font-medium text-ink">Selected Interests &amp; Style</h2>
            <div className="flex flex-wrap gap-2">
              {data.selected_interests.map((intLabel) => (
                <span key={intLabel} className="px-3 py-1 bg-white border border-line text-xs font-semibold text-ink">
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
            <Info className="w-4 h-4 text-claret-dark shrink-0 mt-0.5" />
            <span><strong>How this was classified:</strong> {data.archetype_rule_explanation}</span>
          </p>
          <p>{data.disclaimer}</p>
          <p>{data.subscale_note}</p>
        </div>
      </div>
    </div>
  )
}
