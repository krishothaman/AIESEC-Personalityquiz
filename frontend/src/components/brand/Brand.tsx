// Shared marks of the Four of a Kind world: the monogram, the wordmark with its suit row,
// drawn card suits, the gold ornament rule, and the meadow.

export const EVENT_NAME = 'Four of a Kind'

export type SuitName = 'spade' | 'heart' | 'diamond' | 'club'
export const SUITS: SuitName[] = ['spade', 'heart', 'diamond', 'club']

/** One card suit, drawn (not a font glyph) so every suit shares weight and baseline. */
export function Suit({ name, className = 'w-3 h-3' }: { name: SuitName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="currentColor" aria-hidden="true">
      {name === 'heart' && (
        <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.2 0 3.7 1.3 5.2 3.2 1.5-1.9 3-3.2 5.2-3.2 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z" />
      )}
      {name === 'diamond' && <path d="M12 2.5 19 12l-7 9.5L5 12z" />}
      {name === 'spade' && (
        <path d="M12 2.5S4 8.6 4 13.4c0 2.7 2 4.6 4.4 4.6 1.4 0 2.5-.6 3.1-1.5-.3 2-1.2 3.4-2.8 4.5h6.6c-1.6-1.1-2.5-2.5-2.8-4.5.6.9 1.7 1.5 3.1 1.5 2.4 0 4.4-1.9 4.4-4.6C20 8.6 12 2.5 12 2.5z" />
      )}
      {name === 'club' && (
        <>
          <circle cx="12" cy="7.4" r="3.9" />
          <circle cx="7.2" cy="13.3" r="3.9" />
          <circle cx="16.8" cy="13.3" r="3.9" />
          <path d="M11 12.5h2c0 3.7.9 6 3 7.9H8c2.1-1.9 3-4.2 3-7.9z" />
        </>
      )}
    </svg>
  )
}

/** The square monogram: an italic 4 on bottle green, inside an engraved gold hairline. */
export function Mark({ className = 'w-8 h-8', inverted = false }: { className?: string; inverted?: boolean }) {
  const tone = inverted ? 'bg-paper text-bottle' : 'bg-bottle text-paper'
  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 ${tone} ${className}`}
      aria-hidden="true"
    >
      <span className="absolute inset-[3px] border border-gold-light/60" />
      <span className="font-display italic font-medium text-[1.35em] leading-none -mt-[0.08em]">4</span>
    </span>
  )
}

/** "FOUR OF A KIND" set in spaced capitals, with the four suits beneath: the one place all four meet. */
export function Wordmark({
  className = '',
  tone = 'ink',
  align = 'center',
}: {
  className?: string
  tone?: 'ink' | 'paper'
  align?: 'center' | 'start'
}) {
  const text = tone === 'paper' ? 'text-paper' : 'text-ink'
  return (
    <span className={`inline-flex flex-col leading-none ${align === 'start' ? 'items-start' : 'items-center'} ${className}`}>
      <span className={`font-display font-semibold uppercase tracking-[0.2em] mr-[-0.2em] text-[1em] ${text}`}>
        {EVENT_NAME}
      </span>
      <span className="flex items-center gap-[0.45em] mt-[0.32em] text-gold" aria-hidden="true">
        {SUITS.map((s) => (
          <Suit key={s} name={s} className="w-[0.5em] h-[0.5em]" />
        ))}
      </span>
    </span>
  )
}

/** A gold hairline broken by a single suit: the divider between movements of a page. */
export function Ornament({ suit = 'diamond', className = '' }: { suit?: SuitName; className?: string }) {
  return (
    <div className={`flex items-center gap-3 text-gold ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/60" />
      <Suit name={suit} className="w-2.5 h-2.5" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/60" />
    </div>
  )
}

/** The fixed meadow photo every page sits on. */
export function MeadowBackground() {
  return (
    <div className="meadow" aria-hidden="true">
      <img
        src="/img/meadow.jpg"
        srcSet="/img/meadow-sm.jpg 1100w, /img/meadow.jpg 2400w"
        sizes="100vw"
        alt=""
        fetchPriority="high"
        decoding="async"
      />
    </div>
  )
}
