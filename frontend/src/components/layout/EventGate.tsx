import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { isOrganiser, useAuth } from '../../context/AuthContext'
import { EVENT_CANCELLED } from '../../lib/constants'
import { AuthPage } from '../../pages/AuthPage'
import { FeltBackground, Wordmark } from '../brand/Brand'

/**
 * While the event is cancelled, only organisers get the site (they need the payment records for refunds).
 * Everyone else sees the notice on every address, apart from the sign-in page organisers use.
 * This only hides pages; the backend refuses guest actions itself (`event_cancelled` in its settings).
 */
export function EventGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const { pathname } = useLocation()

  if (!EVENT_CANCELLED || isOrganiser(user)) return <>{children}</>

  // A signed-out organiser opening /admin gets the sign-in page rather than the notice
  const signingIn = pathname === '/auth' || (!user && pathname.startsWith('/admin'))

  return (
    <div className="min-h-screen flex flex-col text-ink">
      <FeltBackground />
      <main className="sheet frame flex-1 flex flex-col justify-center w-full max-w-[1240px] mx-auto my-2 sm:my-5">
        {loading ? (
          <p className="text-center text-sm text-ink/70 animate-pulse">Loading…</p>
        ) : signingIn ? (
          <AuthPage />
        ) : (
          <div className="max-w-xl mx-auto px-6 py-16 text-center space-y-6">
            <Wordmark className="text-[17px]" />
            <h1 className="font-display text-4xl sm:text-5xl font-medium">This event has been cancelled</h1>
            <p className="text-[15px] leading-relaxed text-ink/75">
              We’re sorry, the dinner won’t be going ahead and registration is closed. If you paid the registration
              fee, the AIESEC team will return your money.
            </p>
            <p>
              <Link to="/auth" className="text-xs text-ink/60 underline underline-offset-4 hover:text-claret">
                Organiser sign-in
              </Link>
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
