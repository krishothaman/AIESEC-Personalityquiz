import { Link } from 'react-router-dom'
import { EVENT_NAME, Mark } from '../brand/Brand'

// The footer sits straight on the meadow, below the sheet, in pale text over a dark scrim.
export function Footer() {
  return (
    <footer className="relative mt-10 no-print text-paper/85">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0e110e]/80 pointer-events-none" />
      <div className="relative w-full max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-10 pt-10 pb-8 grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5 mb-3">
            <Mark className="w-6 h-6" inverted />
            <span className="font-display text-[17px] font-medium tracking-[-0.03em] text-paper">{EVENT_NAME}</span>
          </div>
          <p className="text-sm leading-relaxed text-paper/75">
            An AIESEC dinner for making friends, cultural exchange and personal growth. Not a dating event.
          </p>
        </div>

        <div>
          <h3 className="font-mono text-xs text-paper/60 mb-3">Experience</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/#how-it-works" className="hover:text-paper hover:underline">How It Works</Link></li>
            <li><Link to="/auth" className="hover:text-paper hover:underline">Register</Link></li>
            <li><Link to="/dashboard" className="hover:text-paper hover:underline">Guest Dashboard</Link></li>
            <li><Link to="/feedback" className="hover:text-paper hover:underline">Feedback After the Event</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-xs text-paper/60 mb-3">Trust &amp; Privacy</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/privacy" className="hover:text-paper hover:underline">Privacy Notice</Link></li>
            <li><Link to="/privacy#conduct" className="hover:text-paper hover:underline">Code of Conduct</Link></li>
          </ul>
          <p className="text-xs text-paper/60 leading-relaxed mt-4">
            Questions come from the public-domain International Personality Item Pool (IPIP). Profiles are conversation guides, not psychological diagnoses.
          </p>
        </div>
      </div>
      <div className="relative w-full max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-10 pb-6">
        <div className="border-t border-paper/15 pt-4 font-mono text-[11px] text-paper/55 flex flex-wrap gap-x-4 gap-y-1">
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
