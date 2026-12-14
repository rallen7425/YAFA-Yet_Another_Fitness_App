import type { ReactNode } from 'react'

// Small SVG charts for Home, History and Weight (plan M4: no chart library).

/** A goal ring (R18). The label is read out in full; the centre shows the numbers. */
export function Ring({
  label,
  value,
  target,
  color,
  children,
}: {
  label: string
  value: number
  target: number
  color: string
  children: ReactNode
}) {
  const r = 39.5
  const c = 2 * Math.PI * r
  const share = target > 0 ? Math.min(1, value / target) : 0
  return (
    <div role="img" aria-label={label} className="relative h-[88px] w-[88px]">
      <svg width="88" height="88" viewBox="0 0 88 88" aria-hidden className="-rotate-90">
        <circle cx="44" cy="44" r={r} fill="none" stroke="var(--color-mist)" strokeWidth="9" />
        {share > 0 && (
          <circle
            cx="44"
            cy="44"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - share)}
          />
        )}
      </svg>
      <div aria-hidden className="absolute inset-0 flex flex-col items-center justify-center">
        {children}
      </div>
    </div>
  )
}

export interface Point {
  label: string
  value: number
}

/** A weight trend line with a light fill (History card) or with a value axis (Weight screen). */
export function TrendLine({
  points,
  label,
  height = 96,
  axis = false,
}: {
  points: Point[]
  label: string
  height?: number
  axis?: boolean
}) {
  const width = 326
  const left = axis ? 34 : 8
  const right = 8
  const top = 10
  const bottom = axis ? 26 : 8
  if (points.length === 0) return null
  const values = points.map((p) => p.value)
  let min = Math.min(...values)
  let max = Math.max(...values)
  if (max - min < 2) {
    const mid = (max + min) / 2
    min = mid - 1
    max = mid + 1
  }
  // Whole-number bounds, so the axis labels sit on the grid lines inside the chart.
  min = Math.floor(min)
  max = Math.ceil(max)
  if ((max - min) % 2) max += 1
  const x = (i: number) => (points.length === 1 ? (left + width - right) / 2 : left + (i * (width - left - right)) / (points.length - 1))
  const y = (v: number) => top + ((max - v) * (height - top - bottom)) / (max - min)
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' ')
  const ticks = axis ? [min, (min + max) / 2, max] : []
  const firstLabel = points[0]?.label
  const midLabel = points[Math.floor((points.length - 1) / 2)]?.label
  const lastLabel = points.at(-1)?.label
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${width} ${height}`} className="block h-auto w-full">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={left} x2={width - right} y1={y(t)} y2={y(t)} stroke="var(--color-border)" strokeWidth="1" />
          <text x={left - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--color-muted-text)">
            {t}
          </text>
        </g>
      ))}
      {!axis && points.length > 1 && (
        <path d={`${line} L${x(points.length - 1).toFixed(1)} ${height} L${x(0).toFixed(1)} ${height} Z`} fill="var(--color-primary-tint)" />
      )}
      <path d={line} fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.value)} r="2.5" fill="#FFFFFF" stroke="var(--color-primary)" strokeWidth="2" />
      ))}
      {axis && (
        <>
          <text x={left} y={height - 6} textAnchor="start" fontSize="11" fill="var(--color-muted-text)">
            {firstLabel}
          </text>
          {points.length > 2 && (
            <text x={(left + width - right) / 2} y={height - 6} textAnchor="middle" fontSize="11" fill="var(--color-muted-text)">
              {midLabel}
            </text>
          )}
          {points.length > 1 && (
            <text x={width - right} y={height - 6} textAnchor="end" fontSize="11" fill="var(--color-muted-text)">
              {lastLabel}
            </text>
          )}
        </>
      )}
    </svg>
  )
}
