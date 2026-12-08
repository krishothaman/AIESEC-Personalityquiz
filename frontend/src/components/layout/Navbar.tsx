import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Crosshairs, EVENT_NAME, Mark } from '../brand/Brand'

export function Navbar() {
  const { user, participant, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()

  const isOrganiser = user?.role === 'organiser' || user?.role === 'admin'

  const links: { to: string; label: string }[] = [
    { to: '/', label: 'Home' },
    { to: '/privacy', label: 'Privacy & Conduct' },
    ...(user && !participant ? [{ to: '/register', label: 'Complete Registration' }] : []),
    ...(participant
      ? [
          { to: '/assessment', label: 'Questionnaire' },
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
      <Crosshairs />
      <div className="h-14 px-3 sm:px-5 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0" aria-label={`${EVENT_NAME}, home`}>
          <Mark />
          <span className="font-display text-[17px] font-medium tracking-[-0.03em] text-ink">{EVENT_NAME}</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-5 mr-auto ml-6" aria-label="Main navigation">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              aria-current={isActive(l.to) ? 'page' : undefined}
              className={`text-[13px] transition-colors ${
                isActive(l.to)
                  ? 'text-ink underline decoration-bloom decoration-[1.5px] underline-offset-[6px]'
                  : 'text-ink/60 hover:text-ink'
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
                <span className="font-mono text-xs text-ink/70 px-2 py-1 bg-mist" title="Your guest code">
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

        <button
          type="button"
          className="lg:hidden p-2 -mr-1 text-ink hover:bg-ink/5"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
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
                className={`py-2.5 text-[15px] border-b border-mist last:border-0 ${
                  isActive(l.to) ? 'text-ink font-medium' : 'text-ink/70'
                }`}
              >
                {l.label}
                {l.to === '/dashboard' && participant && (
                  <span className="font-mono text-xs text-ink/55 ml-2">{participant.participant_code}</span>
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
