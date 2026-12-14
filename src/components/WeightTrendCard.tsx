import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import type { Settings, WeightEntry } from '../db/schema'
import { formatNumber, signed } from '../domain/format'
import { dayKeyToTime, formatDayDate, formatShortDate, weightsInRange, weightStats } from '../domain/history'
import { toDisplayWeight } from '../domain/units'
import { paths } from '../routes'
import { TrendLine } from './charts'

/** History's weight card (R19): latest weight, change since the first entry, trend line. Tap opens Weight. */
export function WeightTrendCard({ entries, units, now }: { entries: WeightEntry[]; units: Settings['units']; now: number }) {
  const unit = units.weight
  const s = weightStats(entries)
  const shown = (lb: number) => toDisplayWeight(lb, unit)
  const points = weightsInRange(entries, 'all', now).map((e) => ({ label: formatShortDate(dayKeyToTime(e.date)), value: shown(e.lb) }))
  if (!s.latest) {
    return (
      <Link
        to={paths.weight}
        aria-label="Weight, none recorded yet, record weight"
        className="flex items-center gap-2 rounded-card border border-border bg-surface px-4 py-3.5 text-ink"
      >
        <span className="flex flex-1 flex-col">
          <span className="text-[15px] font-semibold">Weight</span>
          <span className="text-[13px] text-muted-text">No weight recorded yet. Tap to record it.</span>
        </span>
        <ChevronRight size={20} aria-hidden className="text-muted-text" />
      </Link>
    )
  }
  const latest = formatNumber(Math.round(shown(s.latest.lb) * 10) / 10)
  return (
    <Link
      to={paths.weight}
      aria-label={`Weight, ${latest} ${unit}, open weight`}
      className="flex flex-col gap-2 rounded-card border border-border bg-surface px-4 py-3.5 text-ink"
    >
      <div className="flex items-end gap-2">
        <div className="flex flex-1 flex-col">
          <span className="text-[13px] font-semibold text-muted-text">Weight · {formatDayDate(dayKeyToTime(s.latest.date))}</span>
          <span className="font-display text-[30px] leading-[1.1] font-extrabold">
            {latest}
            <span className="text-[15px] font-semibold text-muted-text"> {unit}</span>
          </span>
        </div>
        {s.changeSinceFirst !== undefined && s.first && (
          <span className="rounded-pill bg-[#E6F5F3] px-2.5 py-1 text-[13px] font-bold text-[#1F7A73]">
            {signed(shown(s.changeSinceFirst))} {unit} since {formatShortDate(dayKeyToTime(s.first.date))}
          </span>
        )}
        <ChevronRight size={20} aria-hidden className="text-muted-text" />
      </div>
      {points.length > 1 && (
        <TrendLine
          points={points}
          label={`Weight trend, ${points[0]?.label} to ${points.at(-1)?.label}: ${formatNumber(Math.round((points[0]?.value ?? 0) * 10) / 10)} to ${latest} ${unit}`}
        />
      )}
    </Link>
  )
}
