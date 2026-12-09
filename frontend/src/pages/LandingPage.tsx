import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Minus, Plus } from 'lucide-react'
import { apiRequest } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { EVENT_NAME, Ornament, Suit, SUITS } from '../components/brand/Brand'

interface PublicEvent {
  name: string
  subtitle: string
  headline: string
  supporting_text: string
  venue_name: string
  venue_address: string
  event_date: string
  capacity: number
  round_duration_minutes: number
  raw_response_retention_days: number
}

const FALLBACK_EVENT: PublicEvent = {
  name: EVENT_NAME,
  subtitle: 'An AIESEC Experience',
  headline: 'Strangers today. Stories tomorrow.',
  supporting_text: '36 people. 9 tables. Conversations beyond the ordinary.',
  venue_name: 'Venue to be announced',
  venue_address: 'Shared once you’re confirmed',
  event_date: 'Date to be announced',
  capacity: 36,
  round_duration_minutes: 20,
  raw_response_retention_days: 30,
}

const STEPS = [
  {
    title: 'Share how you talk',
    text: 'Answer 12 short personality questions (optional), tell us how you like to talk, and pick 3 interests.',
  },
  {
    title: 'Get your profile card',
    text: 'See your conversation strengths. If you skip the questions, your card is built from your interests.',
  },
  {
    title: 'Get seated',
    text: 'We seat you with guests who speak a language you speak, based on interests, conversation style and goals, with a mix of talkers and listeners at every table.',
  },
  {
    title: 'Meet your table',
    text: 'On the day, see your table number, your tablemates’ names and your table’s conversation starters.',
  },
]

const PROMISES = [
  ['No walking up to strangers.', 'You get a table number and conversation starters.'],
  ['You choose who to avoid.', 'Ask not to sit with people you already know, or send organisers a private note about seating.'],
  ['Your contacts stay private.', 'We share contact details only when both of you opt in.'],
]

const ON_THE_DAY = [
  ['Arrive', 'Check in, put your phone away, and head to the table on your card.'],
  ['Dinner', 'Share a meal with three guests matched on interests, with a mix of talkers and listeners.'],
  ['After', 'Swap contacts only if both of you opt in.'],
]

const FAQS = [
  {
    q: `Is ${EVENT_NAME} a dating event?`,
    a: `No. ${EVENT_NAME} is for friendship, networking and cultural exchange, over dinner in a café.`,
  },
  {
    q: 'Do I have to complete the personality questionnaire?',
    a: 'No, it’s optional. If you skip it, we seat you using your three interests, the languages you speak and how you like to talk.',
  },
  {
    q: 'Is my personality result a psychological diagnosis?',
    a: 'No. We use three short, public-domain Mini-IPIP scales to suggest conversation starters and help with seating. It isn’t a clinical test, and it never decides whether you can come.',
  },
  {
    q: 'Who sees my answers and scores?',
    a: 'Only you see your full results card. Other guests never see your email, answers or personality scores, and your tablemates see your interests only if you opt in.',
  },
  {
    q: 'How do you decide who sits together?',
    a: 'Before the event, we seat everyone at tables of 4. Everyone at a table shares a conversation language, people with shared interests sit together where possible, and every table gets a mix of talkers and listeners. We keep you apart from anyone you asked not to sit with, and from the friends you registered with.',
  },
]

// An illustrative table card, so visitors see what they get on the night. Names are made up.
const SAMPLE_TABLE = {
  number: 7,
  seats: ['You', 'Priya', 'Jonas', 'Mei'],
  shared: ['Travel', 'Film', 'Cooking'],
  starter: 'What’s a place that changed how you think about home?',
}

export function LandingPage() {
  const { user, participant } = useAuth()
  const [eventInfo, setEventInfo] = useState<PublicEvent>(FALLBACK_EVENT)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  useEffect(() => {
    apiRequest<PublicEvent>('/api/event')
      .then(setEventInfo)
      .catch(() => setEventInfo(FALLBACK_EVENT))
  }, [])

  const primaryCtaTarget = !user ? '/auth' : !participant ? '/register' : '/assessment'
  const capacity = eventInfo.capacity || 36

  return (
    <div className="pb-2 sm:pb-5">
      {/* Hero */}
      <section className="sheet frame border-t-0 overflow-hidden">
                <div className="relative grid lg:grid-cols-[1fr_340px] gap-10 lg:gap-16 px-5 sm:px-10 lg:px-14 pt-14 pb-12 sm:pt-20 sm:pb-16">
          <div>
            <h1 className="font-display text-[clamp(3rem,8vw,5.5rem)] font-medium leading-[0.95] text-ink">
              Four <em className="italic font-normal">of&nbsp;a</em> Kind
            </h1>
            <Ornament suit="spade" className="max-w-[220px] mt-6" />
            <h2 className="font-display text-[clamp(1.5rem,3.2vw,2.25rem)] font-normal leading-[1.12] text-ink/80 mt-5 max-w-xl">
              {eventInfo.headline}
            </h2>
            <p className="text-base sm:text-lg text-ink/70 mt-5 max-w-lg leading-relaxed">
              {eventInfo.supporting_text} An AIESEC dinner for friendship and cultural exchange, not dating.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link to={primaryCtaTarget} className="btn-primary px-5 py-3">
                Discover Your Personality
              </Link>
              <a href="#how-it-works" className="btn-ghost px-5 py-3">
                How It Works
              </a>
            </div>
          </div>

          <dl className="self-end bg-paper border border-line text-sm">
            {[
              ['Date', eventInfo.event_date],
              ['Venue', eventInfo.venue_name],
              ['Where', eventInfo.venue_address],
              ['Seats', `${capacity} guests, tables of 4`],
              ['Who', 'Adults 18+'],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[72px_1fr] gap-3 px-4 py-3 border-b border-line last:border-0">
                <dt className="label-caps text-xs text-ink/55 pt-0.5">{k}</dt>
                <dd className="text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Window onto the meadow, holding an example of the card guests get */}
      <section
        className="relative border-x-[10px] sm:border-x-[28px] lg:border-x-[56px] border-b-[10px] sm:border-b-[28px] border-paper/[0.97] px-3 py-14 sm:py-20 flex justify-center"
        aria-label="Example table card"
      >
        <div className="absolute inset-0 border border-line pointer-events-none" aria-hidden="true" />
        <figure className="relative w-full max-w-[420px] bg-paper frame shadow-cafe border border-line">
          <div className="flex items-center justify-between px-5 py-3 border-b border-line">
            <span className="flourish text-lg text-ink/75">Your table</span>
            <span className="label-caps text-xs text-ink/45">Example</span>
          </div>
          <div className="px-5 pt-5 pb-6">
            <p className="flex items-baseline gap-3 text-ink">
              <span className="label-caps text-ink/60">Table</span>
              <span className="flourish text-7xl leading-none">{SAMPLE_TABLE.number}</span>
            </p>
            <ul className="grid grid-cols-2 gap-px bg-line border border-line mt-5">
              {SAMPLE_TABLE.seats.map((name, i) => (
                <li key={name} className="bg-paper px-3 py-2.5 flex items-center gap-2 text-sm">
                  <Suit name={SUITS[i]} className={`w-3 h-3 ${i === 0 ? 'text-claret' : 'text-gold'}`} />
                  <span className={i === 0 ? 'font-medium text-ink' : 'text-ink/80'}>{name}</span>
                </li>
              ))}
            </ul>
            <p className="label-caps text-xs text-ink/55 mt-5">You have in common</p>
            <p className="text-sm text-ink mt-1">{SAMPLE_TABLE.shared.join(' · ')}</p>
            <p className="label-caps text-xs text-ink/55 mt-4">Start with</p>
            <p className="text-[15px] text-ink mt-1 leading-snug">“{SAMPLE_TABLE.starter}”</p>
          </div>
          <figcaption className="sr-only">
            An example of the table card each guest sees on the night. The names are made up.
          </figcaption>
        </figure>
      </section>

      {/* About + how it works */}
      <section id="how-it-works" className="sheet frame border-t-0 scroll-mt-24">
        <div className="grid lg:grid-cols-2">
          <div className="px-5 sm:px-10 lg:px-14 py-12 sm:py-16 lg:border-r border-line">
            <h2 className="font-display text-3xl sm:text-[40px] font-medium leading-[1.06] text-ink max-w-md">
              Real conversations deserve better than a two-line bio.
            </h2>
            <div className="space-y-4 mt-6 text-ink/75 leading-relaxed max-w-[62ch]">
              <p>
                {EVENT_NAME} brings together around {capacity} curious young adults (18+) for a phone-free dinner in a café. Instead of leaving you to wander the room wondering who to talk to, we seat you at a table of 4 with people who share your interests, mixing talkers and listeners so the conversation keeps going all evening.
              </p>
              <p>
                Come to make friends, hear how other people see the world, or step a little outside your comfort zone. Every table gets conversation starters based on what its guests have in common, so nobody has to come up with the first question.
              </p>
            </div>
          </div>
          <div className="px-5 sm:px-10 lg:px-14 py-12 sm:py-16 border-t lg:border-t-0 border-line">
            <h2 className="font-display text-2xl font-medium text-ink">How we decide who sits together</h2>
            <ol className="mt-6 border-t border-line">
              {STEPS.map((step, i) => (
                <li key={step.title} className="grid grid-cols-[36px_1fr] gap-3 py-5 border-b border-line">
                  <span className="flourish text-2xl leading-none text-claret">{i + 1}</span>
                  <div>
                    <h3 className="text-[17px] font-medium text-ink tracking-[-0.02em]">{step.title}</h3>
                    <p className="text-sm text-ink/70 mt-1 leading-relaxed">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* What to expect + the night itself */}
      <section className="sheet frame border-t-0">
        <div className="grid lg:grid-cols-2">
          <div className="px-5 sm:px-10 lg:px-14 py-12 sm:py-16 lg:border-r border-line">
            <h2 className="font-display text-3xl sm:text-[40px] font-medium leading-[1.06] text-ink max-w-md">
              Made for people who don’t know anyone there yet.
            </h2>
            <ul className="mt-8 space-y-5">
              {PROMISES.map(([lead, rest]) => (
                <li key={lead} className="flex gap-3">
                  <Check className="w-4 h-4 text-claret shrink-0 mt-1" strokeWidth={2.25} />
                  <p className="text-ink/75 leading-relaxed">
                    <span className="font-medium text-ink">{lead}</span> {rest}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div className="px-5 sm:px-10 lg:px-14 py-12 sm:py-16 border-t lg:border-t-0 border-line">
            <h2 className="font-display text-2xl font-medium text-ink">On the day</h2>
            <dl className="mt-6 border-t border-line">
              {ON_THE_DAY.map(([when, what]) => (
                <div key={when} className="grid grid-cols-[88px_1fr] gap-3 py-5 border-b border-line">
                  <dt className="flourish text-xl text-claret">{when}</dt>
                  <dd className="text-ink/75 leading-relaxed">{what}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* About AIESEC + FAQ */}
      <section className="sheet frame border-t-0">
        <div className="grid lg:grid-cols-[1fr_1.4fr]">
          <div className="px-5 sm:px-10 lg:px-14 py-12 sm:py-16 lg:border-r border-line">
            <h2 className="font-display text-2xl font-medium text-ink">Who’s hosting</h2>
            <p className="text-ink/75 leading-relaxed mt-4 max-w-[60ch]">
              AIESEC is a global, non-political, independent, not-for-profit organisation run by young people. It has been building leadership through cross-cultural exchange since 1948.
            </p>
            <p className="text-ink/75 leading-relaxed mt-4 max-w-[60ch]">
              {EVENT_NAME} brings that exchange to a local café, where young adults from different backgrounds sit down to dinner and get to know each other.
            </p>
          </div>
          <div className="px-5 sm:px-10 lg:px-14 py-12 sm:py-16 border-t lg:border-t-0 border-line">
            <h2 className="font-display text-2xl font-medium text-ink">Questions</h2>
            <div className="mt-6 border-t border-line">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx
                const panelId = `faq-${idx}`
                return (
                  <div key={item.q} className="border-b border-line">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="w-full py-4 text-left flex items-center justify-between gap-4 text-[15px] font-medium text-ink hover:text-claret-dark transition-colors"
                    >
                      <span>{item.q}</span>
                      {isOpen ? <Minus className="w-4 h-4 shrink-0" /> : <Plus className="w-4 h-4 shrink-0" />}
                    </button>
                    {isOpen && (
                      <p id={panelId} className="pb-5 -mt-1 text-sm text-ink/70 leading-relaxed max-w-[65ch]">
                        {item.a}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Closing call, back over the meadow */}
      <section className="relative border-x-[10px] sm:border-x-[28px] lg:border-x-[56px] border-b-[10px] sm:border-b-[28px] border-paper/[0.97] px-3 py-16 sm:py-24 flex justify-center">
        <div className="absolute inset-0 border border-line pointer-events-none" aria-hidden="true" />
        <div className="relative w-full max-w-xl bg-paper frame border border-line shadow-cafe px-6 sm:px-10 py-10 text-center">
          <Ornament suit="heart" className="max-w-[180px] mx-auto mb-6" />
          <h2 className="font-display text-3xl sm:text-4xl font-medium leading-[1.08] text-ink">
            Ready to pull up a chair?
          </h2>
          <p className="text-ink/70 mt-4 max-w-md mx-auto">
            Register, tell us how you like to talk, and get your profile card. It takes about five minutes.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 mt-7">
            <Link to={primaryCtaTarget} className="btn-primary px-5 py-3">
              Discover Your Personality
            </Link>
            <Link to="/privacy" className="btn-ghost px-5 py-3">
              Privacy &amp; Code of Conduct
            </Link>
          </div>
          <p className="text-xs text-ink/60 mt-6 max-w-md mx-auto leading-relaxed">
            Your raw questionnaire answers are scheduled for deletion after {eventInfo.raw_response_retention_days || 30} days. You can skip the personality questions, change what you share or delete your registration at any time.
          </p>
        </div>
      </section>
    </div>
  )
}
