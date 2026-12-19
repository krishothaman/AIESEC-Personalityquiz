import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { isOrganiser as isOrganiserUser, useAuth } from '../../context/AuthContext'
import { EVENT_NAME, Mark, Wordmark } from '../brand/Brand'

export function Navbar() {
  const { user, participant, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()

  const isOrganiser = isOrganiserUser(user)
  // Organisers never register, so they never see the guest steps
  const guest = isOrganiser ? null : participant

  const links: { to: string; label: string }[] = [
    ...(user ? [] : [{ to: '/', label: 'Home' }]),
    { to: '/privacy', label: 'Privacy & Conduct' },
    ...(user && !participant && !isOrganiser ? [{ to: '/register', label: 'Complete Registration' }] : []),
    ...(guest && !guest.assessment_complete ? [{ to: '/assessment', label: 'Personality Test' }] : []),
    ...(guest?.assessment_complete && !guest.payment_submitted ? [{ to: '/payment', label: 'Pay Fee' }] : []),
    ...(guest?.assessment_complete && guest.payment_submitted
      ? [
          { to: '/results', label: 'My Profile' },
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/feedback', label: 'Feedback' },
        ]
      : []),
    ...(isOrganiser ? [{ to: '/admin', label: 'Organiser' }] : []),
  ]

  const isActive = (to: string) =>
    to === '/admin' ? location.pathname.startsWith('/admin') : location.pathname === to

  return (
    <header className="sheet sticky top-2 sm:top-5 z-40 no-print">
      <div className="h-16 px-3 sm:px-5 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0" aria-label={`${EVENT_NAME}, home`}>
          <Mark className="w-9 h-9 text-[15px]" />
          {/* On a phone the organiser button needs the room, so organisers see just the mark there */}
          <Wordmark className={`text-[15px] ${isOrganiser ? 'hidden sm:inline-flex' : ''}`} />
        </Link>

        <nav className="hidden lg:flex items-center gap-5 mr-auto ml-6" aria-label="Main navigation">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              aria-current={isActive(l.to) ? 'page' : undefined}
              className={`label-caps transition-colors duration-300 ${
                isActive(l.to)
                  ? 'text-ink underline decoration-gold underline-offset-[7px]'
                  : 'text-ink/65 hover:text-claret'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          {user ? (
            <>
              {participant && (
                <span className="font-mono text-xs text-ink/75 px-2.5 py-1 border border-line" title="Your guest code">
                  {participant.participant_code}
                </span>
              )}
              <button type="button" onClick={() => signOut()} className="btn-ghost">
                Sign Out
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn-primary">
              Sign In / Join
            </Link>
          )}
        </div>

        <div className="lg:hidden flex items-center gap-2">
          {/* Organisers reach the console in one tap on a phone, without opening the menu */}
          {isOrganiser && !location.pathname.startsWith('/admin') && (
            <Link to="/admin" onClick={() => setOpen(false)} className="btn-primary px-3 py-2.5">
              Organiser
            </Link>
          )}
          <button
            type="button"
            className="p-2 -mr-1 text-ink hover:bg-ink/5"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-line px-3 sm:px-5 py-3">
          <nav className="flex flex-col" aria-label="Main navigation">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                aria-current={isActive(l.to) ? 'page' : undefined}
                className={`py-3 label-caps text-xs border-b border-mist last:border-0 ${
                  isActive(l.to) ? 'text-claret' : 'text-ink/70'
                }`}
              >
                {l.label}
                {l.to === '/dashboard' && participant && (
                  <span className="font-mono normal-case tracking-normal text-xs text-ink/55 ml-2">{participant.participant_code}</span>
                )}
              </Link>
            ))}
          </nav>
          <div className="pt-3">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  signOut()
                  setOpen(false)
                }}
                className="btn-ghost w-full"
              >
                Sign Out
              </button>
            ) : (
              <Link to="/auth" onClick={() => setOpen(false)} className="btn-primary w-full">
                Sign In / Join
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
