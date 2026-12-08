// Shared marks of the Four of a Kind world: the four-petal logo, crop-mark corners, and the meadow.

export const EVENT_NAME = 'Four of a Kind'

/** Four petals for four people at a table, set in an ink square. */
export function Mark({ className = 'w-7 h-7', inverted = false }: { className?: string; inverted?: boolean }) {
  const [ground, petals] = inverted ? ['bg-paper', 'text-ink'] : ['bg-ink', 'text-paper']
  return (
    <span className={`inline-flex items-center justify-center shrink-0 ${ground} ${petals} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" className="w-[62%] h-[62%]" fill="currentColor">
        <ellipse cx="12" cy="6.6" rx="3.1" ry="4.6" />
        <ellipse cx="12" cy="17.4" rx="3.1" ry="4.6" />
        <ellipse cx="6.6" cy="12" rx="4.6" ry="3.1" />
        <ellipse cx="17.4" cy="12" rx="4.6" ry="3.1" />
        <circle cx="12" cy="12" r="1.7" className={inverted ? "text-paper" : "text-ink"} fill="currentColor" />
      </svg>
    </span>
  )
}

/** Crop marks ("+") at the four corners of the nearest positioned parent. */
export function Crosshairs({ className = 'text-ink/35' }: { className?: string }) {
  const corners = ['-left-[6px] -top-[6px]', '-right-[6px] -top-[6px]', '-left-[6px] -bottom-[6px]', '-right-[6px] -bottom-[6px]']
  return (
    <>
      {corners.map((pos) => (
        <svg
          key={pos}
          viewBox="0 0 11 11"
          className={`pointer-events-none absolute w-[11px] h-[11px] ${pos} ${className}`}
          aria-hidden="true"
        >
          <path d="M5.5 0v11M0 5.5h11" stroke="currentColor" strokeWidth="1" />
        </svg>
      ))}
    </>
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
