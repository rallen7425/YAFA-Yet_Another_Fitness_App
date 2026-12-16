import type { ReactNode } from 'react'

/**
 * The countdown ring (R12, E2), like the goal rings: a grey track, the share
 * filling clockwise from the top in primary blue, and the time in the middle.
 * Nothing is drawn at a share of 0, so no dot shows before Start.
 */
export function CountdownRing({ share, label, children }: { share: number; label: string; children: ReactNode }) {
  const size = 200
  const stroke = 12
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const s = Math.min(1, Math.max(0, share))
  return (
    <div role="timer" aria-label={label} className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-border)" strokeWidth={stroke} />
        {s > 0 && (
          <circle
            data-testid="ring-progress"
            data-share={s.toFixed(3)}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth={stroke}
            strokeLinecap={s < 1 ? 'round' : 'butt'}
            strokeDasharray={c}
            strokeDashoffset={c * (1 - s)}
          />
        )}
      </svg>
      <div aria-hidden className="absolute inset-0 flex flex-col items-center justify-center">
        {children}
      </div>
    </div>
  )
}
