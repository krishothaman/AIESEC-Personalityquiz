import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

/** Signed-in pages. With requirePayment, a registered guest who has not uploaded their payment goes to /payment first. */
export function ProtectedRoute({ children, requirePayment = false }: { children: React.ReactNode; requirePayment?: boolean }) {
  const { user, participant, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-sm text-ink/70 animate-pulse">Loading your session…</div>
      </div>
    )
  }
  if (!user) return <Navigate to="/auth" replace />
  if (requirePayment && participant && !participant.payment_submitted) return <Navigate to="/payment" replace />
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
  if (user.role !== 'organiser' && user.role !== 'admin') {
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
