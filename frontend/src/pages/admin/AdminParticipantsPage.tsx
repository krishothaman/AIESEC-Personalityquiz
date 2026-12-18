import React, { useEffect, useState } from 'react'
import { Download, Search, Trash2, UserCheck, UserX, Ban } from 'lucide-react'
import { apiRequest } from '../../lib/api'
import { useAuth } from '../../context/AuthContext'

interface AdminParticipant {
  id: string
  participant_code: string
  full_name: string
  preferred_name: string
  email: string
  organisation: string | null
  preferred_languages: string[]
  status: string
  checked_in: boolean
  payment_submitted_at: string | null
  consent_personality_profiling: boolean
  interests: string[]
  archetype: string | null
  questionnaire_complete: boolean
  preferences: { private_organiser_note?: string | null; avoid_known_people?: string } | null
}

interface Exclusion {
  id: string
  participant_a_id: string
  participant_b_id: string
  reason: string | null
  source: string
}

export function AdminParticipantsPage() {
  const { token } = useAuth()
  const [participants, setParticipants] = useState<AdminParticipant[]>([])
  const [exclusions, setExclusions] = useState<Exclusion[]>([])
  const [search, setSearch] = useState('')
  const [checkedFilter, setCheckedFilter] = useState<string>('all')
  const [selected, setSelected] = useState<AdminParticipant | null>(null)
  const [payment, setPayment] = useState<{ p: AdminParticipant; screenshot: string; uploaded_at: string } | null>(null)

  const [exclA, setExclA] = useState('')
  const [exclB, setExclB] = useState('')
  const [exclReason, setExclReason] = useState('')
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    const params = new URLSearchParams()
    if (search.trim()) params.set('search', search.trim())
    if (checkedFilter === 'yes') params.set('checked_in', 'true')
    if (checkedFilter === 'no') params.set('checked_in', 'false')

    apiRequest<AdminParticipant[]>(`/api/admin/participants?${params.toString()}`, {}, token).then(setParticipants)
    apiRequest<Exclusion[]>('/api/admin/exclusions', {}, token).then(setExclusions)
  }

  useEffect(() => {
    if (token) load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, search, checkedFilter])

  const viewPayment = async (p: AdminParticipant) => {
    setError(null)
    try {
      const proof = await apiRequest<{ screenshot: string; uploaded_at: string }>(
        `/api/admin/participants/${p.id}/payment`,
        {},
        token
      )
      setPayment({ p, ...proof })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the payment screenshot.')
    }
  }

  const toggleCheckIn = async (p: AdminParticipant) => {
    await apiRequest(
      `/api/admin/participants/${p.id}`,
      { method: 'PATCH', body: JSON.stringify({ checked_in: !p.checked_in }) },
      token
    )
    load()
  }

  const toggleWithdraw = async (p: AdminParticipant) => {
    const nextStatus = p.status === 'withdrawn' ? 'assessed' : 'withdrawn'
    await apiRequest(
      `/api/admin/participants/${p.id}`,
      { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) },
      token
    )
    load()
  }

  const deleteParticipant = async (p: AdminParticipant) => {
    if (!window.confirm(`Permanently delete ${p.participant_code} (${p.preferred_name})?`)) return
    await apiRequest(`/api/admin/participants/${p.id}`, { method: 'DELETE' }, token)
    setSelected(null)
    load()
  }

  const addExclusion = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      await apiRequest(
        '/api/admin/exclusions',
        {
          method: 'POST',
          body: JSON.stringify({ participant_a_id: exclA, participant_b_id: exclB, reason: exclReason || null }),
        },
        token
      )
      setExclReason('')
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create exclusion.')
    }
  }

  const removeExclusion = async (id: string) => {
    await apiRequest(`/api/admin/exclusions/${id}`, { method: 'DELETE' }, token)
    load()
  }

  const downloadCsv = async () => {
    const csv = await apiRequest<string>('/api/admin/exports/participants.csv', {}, token)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'participants.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const byId = Object.fromEntries(participants.map((p) => [p.id, p]))

  return (
    <div className="space-y-8">
      {/* Toolbar */}
      <div className="bg-paper border border-line rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-claret absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, name, email…"
              className="pl-9 pr-3 py-2 rounded-xl border border-line bg-white text-xs w-64"
            />
          </div>
          <select
            value={checkedFilter}
            onChange={(e) => setCheckedFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-line bg-white text-xs font-medium"
          >
            <option value="all">All Attendance</option>
            <option value="yes">Checked-In Only</option>
            <option value="no">Not Checked-In</option>
          </select>
        </div>

        <button
          type="button"
          onClick={downloadCsv}
          className="inline-flex items-center gap-1.5 bg-ink font-mono text-[13px] font-medium text-paper px-4 py-2 rounded-xl hover:bg-ink-soft"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="bg-paper border border-line rounded-3xl overflow-x-auto shadow-card">
        <table className="w-full text-left text-xs">
          <thead className="bg-mist/70 text-ink/70 font-mono font-normal">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Participant</th>
              <th className="px-4 py-3">Languages</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Notes / Profile</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-mist">
            {participants.map((p) => (
              <tr key={p.id} className="hover:bg-white/60">
                <td className="px-4 py-3 font-bold text-ink">{p.participant_code}</td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-ink">{p.preferred_name}</div>
                  <div className="text-[11px] text-ink/65">{p.full_name} · {p.email}</div>
                </td>
                <td className="px-4 py-3">{p.preferred_languages.join(', ')}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2.5 py-1 rounded-full font-semibold ${
                      p.status === 'withdrawn'
                        ? 'bg-red-100 text-red-800'
                        : p.checked_in
                        ? 'bg-bottle-tint text-ink'
                        : 'bg-mist text-claret-dark'
                    }`}
                  >
                    {p.status === 'withdrawn' ? 'Withdrawn' : p.checked_in ? 'Checked In' : p.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {p.payment_submitted_at ? (
                    <button type="button" onClick={() => viewPayment(p)} className="text-bottle font-semibold hover:underline">
                      Paid · View
                    </button>
                  ) : (
                    <span className="text-claret-dark font-semibold">Not paid</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setSelected(p)}
                    className="text-claret-dark font-semibold hover:underline"
                  >
                    {p.questionnaire_complete ? 'Inspect Profile' : 'Incomplete'}
                  </button>
                  {p.preferences?.private_organiser_note && (
                    <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">
                      Note
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleCheckIn(p)}
                    disabled={p.status === 'withdrawn'}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-line font-semibold hover:bg-bottle-tint disabled:opacity-40"
                  >
                    <UserCheck className="w-3.5 h-3.5" /> {p.checked_in ? 'Uncheck' : 'Check In'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWithdraw(p)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-line font-semibold hover:bg-mist"
                  >
                    <UserX className="w-3.5 h-3.5" /> {p.status === 'withdrawn' ? 'Restore' : 'Withdraw'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteParticipant(p)}
                    title="Process data deletion request"
                    className="inline-flex items-center p-1.5 rounded-lg text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Payment screenshot */}
      {payment && (
        <div className="bg-paper border-2 border-ink/20 p-6 space-y-3 text-sm">
          <div className="flex justify-between items-center gap-4">
            <h3 className="font-display text-xl font-medium text-ink">
              Payment from {payment.p.participant_code} — {payment.p.full_name}
            </h3>
            <button type="button" onClick={() => setPayment(null)} className="text-xs font-semibold underline">
              Close
            </button>
          </div>
          <p className="text-xs text-ink/70">Uploaded {new Date(payment.uploaded_at).toLocaleString()}</p>
          <img src={payment.screenshot} alt={`Payment screenshot from ${payment.p.full_name}`} className="max-h-[70vh] w-auto border border-line" />
        </div>
      )}

      {/* Selected Profile Drawer */}
      {selected && (
        <div className="bg-paper border-2 border-ink/20 rounded-3xl p-6 space-y-2 text-sm">
          <div className="flex justify-between items-center">
            <h3 className="font-display text-xl font-medium text-ink">
              {selected.participant_code} — {selected.full_name} ({selected.preferred_name})
            </h3>
            <button type="button" onClick={() => setSelected(null)} className="text-xs font-semibold underline">
              Close
            </button>
          </div>
          <p className="text-xs text-ink/80">
            Organisation: {selected.organisation || '—'} · Archetype: {selected.archetype || 'Opted Out / Pending'}
          </p>
          <p className="text-xs text-ink/80">Interests: {selected.interests.join(', ') || 'None yet'}</p>
          {selected.preferences?.private_organiser_note && (
            <p className="text-xs bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-950">
              <strong>Private Pairing Note:</strong> {selected.preferences.private_organiser_note}
            </p>
          )}
        </div>
      )}

      {/* Do-Not-Pair Exclusions */}
      <div className="bg-paper border border-line rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-xl font-medium text-ink flex items-center gap-2">
          <Ban className="w-5 h-5 text-claret" /> Do-Not-Pair Exclusions
        </h2>
        <form onSubmit={addExclusion} className="grid sm:grid-cols-4 gap-3 text-xs">
          <select
            required
            value={exclA}
            onChange={(e) => setExclA(e.target.value)}
            className="px-3 py-2 rounded-xl border border-line bg-white"
          >
            <option value="">Participant A…</option>
            {participants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.participant_code} · {p.preferred_name}
              </option>
            ))}
          </select>
          <select
            required
            value={exclB}
            onChange={(e) => setExclB(e.target.value)}
            className="px-3 py-2 rounded-xl border border-line bg-white"
          >
            <option value="">Participant B…</option>
            {participants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.participant_code} · {p.preferred_name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={exclReason}
            onChange={(e) => setExclReason(e.target.value)}
            placeholder="Reason (optional)"
            className="px-3 py-2 rounded-xl border border-line bg-white"
          />
          <button type="submit" className="bg-ink font-mono text-[13px] font-medium text-paper rounded-xl px-4 py-2">
            Add Exclusion
          </button>
        </form>
        {error && <p className="text-xs text-red-700">{error}</p>}

        <div className="space-y-2 text-xs">
          {exclusions.map((ex) => (
            <div key={ex.id} className="flex items-center justify-between bg-white border border-line rounded-xl px-4 py-2.5">
              <span>
                <strong>{byId[ex.participant_a_id]?.participant_code || ex.participant_a_id}</strong> ↔{' '}
                <strong>{byId[ex.participant_b_id]?.participant_code || ex.participant_b_id}</strong>
                {ex.reason ? ` — ${ex.reason}` : ''}
              </span>
              <button type="button" onClick={() => removeExclusion(ex.id)} className="text-red-700 font-semibold hover:underline">
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
