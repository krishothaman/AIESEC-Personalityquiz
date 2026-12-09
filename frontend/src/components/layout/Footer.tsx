import { Link } from 'react-router-dom'
import { EVENT_NAME, Wordmark } from '../brand/Brand'

// The footer sits straight on the meadow, below the sheet, in ivory text over a dark scrim.
export function Footer() {
  const link = 'transition-colors duration-300 hover:text-paper hover:underline decoration-gold-light'
  return (
    <footer className="relative mt-10 no-print text-paper/85">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0e110e]/80 pointer-events-none" />
      <div className="relative w-full max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-10 pt-10 pb-8 grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Wordmark tone="paper" align="start" className="text-[19px] mb-4" />
          <p className="text-sm leading-relaxed text-paper/75">
            An AIESEC dinner for making friends, cultural exchange and personal growth. Not a dating event.
          </p>
        </div>

        <div>
          <h3 className="label-caps text-paper/60 mb-3">Experience</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/#how-it-works" className={link}>How It Works</Link></li>
            <li><Link to="/auth" className={link}>Register</Link></li>
            <li><Link to="/dashboard" className={link}>Guest Dashboard</Link></li>
            <li><Link to="/feedback" className={link}>Feedback After the Event</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="label-caps text-paper/60 mb-3">Trust &amp; Privacy</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/privacy" className={link}>Privacy Notice</Link></li>
            <li><Link to="/privacy#conduct" className={link}>Code of Conduct</Link></li>
          </ul>
          <p className="text-xs text-paper/60 leading-relaxed mt-4">
            Questions come from the public-domain International Personality Item Pool (IPIP). Profiles are conversation guides, not psychological diagnoses.
          </p>
        </div>
      </div>
      <div className="relative w-full max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-10 pb-6">
        <div className="border-t border-gold-light/25 pt-4 label-caps text-[10px] text-paper/55 flex flex-wrap gap-x-5 gap-y-1">
          <span>{EVENT_NAME}</span>
          <span>Organised by AIESEC</span>
          <span>Adults 18+</span>
          <span>
            Photo:{' '}
            <a href="https://unsplash.com/photos/purple-loosestrife-and-wildflowers-4IqTki_q8KI" className="underline hover:text-paper" target="_blank" rel="noreferrer">
              Unsplash
            </a>
          </span>
        </div>
      </div>
    </footer>
  )
}
