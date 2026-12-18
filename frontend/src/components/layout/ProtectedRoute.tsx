import React from 'react'
import { Navigate } from 'react-router-dom'
import { homePath, isOrganiser, useAuth } from '../../context/AuthContext'

type Step = 'answering' | 'assessed' | 'paid'

/**
 * Signed-in pages. `step` is how far through sign-up a guest must be to see the page
 * (register, then the personality test, then payment); anyone not there yet is sent to their next step.
 * 'answering' is the personality test: open from registration until payment, after which answers are locked.
 * Organisers never register, so guest pages send them to the organiser area.
 */
export function ProtectedRoute({ children, step }: { children: React.ReactNode; step?: Step }) {
  const { user, participant, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-sm text-ink/70 animate-pulse">Loading your session…</div>
      </div>
    )
  }
  if (!user) return <Navigate to="/auth" replace />
  if (step) {
    const ready =
      !isOrganiser(user) &&
      !!participant &&
      ((step === 'answering' && !participant.payment_submitted) ||
        (step === 'assessed' && participant.assessment_complete) ||
        (step === 'paid' && participant.assessment_complete && participant.payment_submitted))
    if (!ready) return <Navigate to={homePath(user, participant)} replace />
  }
  return <>{children}</>
}

export function OrganiserRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-sm text-ink/70 animate-pulse">Verifying organiser access…</div>
      </div>
    )
  }
  if (!user) return <Navigate to="/auth" replace />
  if (!isOrganiser(user)) {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 bg-paper rounded-3xl border border-line text-center">
        <h1 className="font-display text-2xl font-medium text-ink mb-2">Organiser Access Required</h1>
        <p className="text-sm text-ink/75">
          This area is restricted to authorised AIESEC event organisers.
        </p>
      </div>
    )
  }
  return <>{children}</>
}
