import { useState } from 'react'
import { Link } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { Check, ChevronLeft } from 'lucide-react'
import { TrendLine } from '../../components/charts'
import { PrimaryButton } from '../../components/Field'
import { getSettings, listWeights, saveWeight } from '../../db/repo'
import type { Settings, WeightEntry } from '../../db/schema'
import { formatNumber, signed } from '../../domain/format'
import {
  dayKey,
  dayKeyToTime,
  formatDayDate,
  formatShortDate,
  formatWeekday,
  weightRows,
  weightsInRange,
  weightStats,
  type WeightRange,
} from '../../domain/history'
import { fromDisplayWeight, toDisplayWeight } from '../../domain/units'
import { useNow } from '../../hooks/useNow'
import { paths } from '../../routes'

const card = 'flex flex-col gap-3.5 rounded-card border border-border bg-surface p-4'
const cardTitle = 'm-0 text-[11px] font-bold tracking-[0.1em] text-muted-text uppercase'
const RANGES: { key: WeightRange; label: string }[] = [
  { key: '10wk', label: '10 wk' },
  { key: '6mo', label: '6 mo' },
  { key: 'all', label: 'All' },
]

/** Weight (R22): record weight on any day, starting from the last entry; progress chart; recent entries. */
export function Weight() {
  const settings = useLiveQuery(getSettings)
  const weights = useLiveQuery(listWeights)
  if (!settings || !weights) return <p className="pt-6 text-muted-text">Opening weight…</p>
  return <WeightScreen settings={settings} weights={weights} />
}

function WeightScreen({ settings, weights }: { settings: Settings; weights: WeightEntry[] }) {
  const now = useNow()
  const unit = settings.units.weight
  const step = unit === 'kg' ? 0.1 : 0.2
  const shown = (lb: number) => Math.round(toDisplayWeight(lb, unit) * 10) / 10
  const stats = weightStats(weights)
  const today = dayKey(now)

  const [date, setDate] = useState(today)
  const [value, setValue] = useState(stats.latest ? formatNumber(shown(stats.latest.lb)) : '')
  const [saved, setSaved] = useState<string | null>(null)
  const [range, setRange] = useState<WeightRange>('10wk')
  const [showAll, setShowAll] = useState(false)

  const n = Number.parseFloat(value)
  const valid = Number.isFinite(n) && n > 0 && !!date
  const change = (v: string) => {
    setValue(v.replace(/[^0-9.]/g, ''))
    setSaved(null)
  }
  const bump = (by: number) => change(formatNumber(Math.max(0, (Number.isFinite(n) ? n : 0) + by)))
  const pickDate = (d: string) => {
    setDate(d)
    setSaved(null)
    // A day already recorded starts from its own entry, to fix it.
    const existing = weights.find((e) => e.date === d)
    if (existing) setValue(formatNumber(shown(existing.lb)))
  }
  const save = async () => {
    if (!valid) return
    await saveWeight(date, fromDisplayWeight(n, unit))
    setSaved(`Saved ${formatNumber(n)} ${unit} for ${formatDayDate(dayKeyToTime(date))}`)
  }

  const points = weightsInRange(weights, range, now).map((e) => ({ label: formatShortDate(dayKeyToTime(e.date)), value: shown(e.lb) }))
  const rows = weightRows(weights)
  const visibleRows = showAll ? rows : rows.slice(0, 10)
  const stepper = 'flex h-14 w-14 shrink-0 items-center justify-center rounded-pill border border-border bg-surface text-2xl'

  return (
    <div className="pb-6">
      <header className="-ml-2 flex items-center gap-1.5 pt-3.5 pb-2">
        <Link to={paths.home} aria-label="Back to Home" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill">
          <ChevronLeft size={24} aria-hidden />
        </Link>
        <h1 className="m-0 font-display text-2xl font-bold tracking-[-0.02em]">Weight</h1>
      </header>

      <div className="flex flex-col gap-3">
        <section aria-labelledby="log-weight" className={card}>
          <div className="flex items-center justify-between gap-3">
            <h2 id="log-weight" className={cardTitle}>
              Log weight
            </h2>
            <div className="flex items-center gap-2">
              <label htmlFor="weight-date" className="text-[13px] font-semibold text-muted-text">
                Date
              </label>
              <input
                id="weight-date"
                type="date"
                value={date}
                max={today}
                onChange={(e) => pickDate(e.target.value)}
                className="min-h-11 rounded-input border border-border bg-surface px-2.5 text-[15px] font-semibold"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Decrease weight" onClick={() => bump(-step)} className={stepper}>
              −
            </button>
            <div className="flex min-w-0 flex-1 flex-col items-center">
              <label htmlFor="weight-value" className="text-[13px] font-semibold text-muted-text">
                {unit === 'kg' ? 'Kilograms' : 'Pounds'}
              </label>
              <input
                id="weight-value"
                inputMode="decimal"
                value={value}
                placeholder="0"
                onChange={(e) => change(e.target.value)}
                className="w-full bg-transparent text-center font-display text-[40px] leading-tight font-extrabold tabular-nums outline-none"
              />
            </div>
            <button type="button" aria-label="Increase weight" onClick={() => bump(step)} className={stepper}>
              +
            </button>
          </div>
          <p className="m-0 text-center text-[13px] text-muted-text">
            {stats.latest
              ? `Starts at your last entry, ${formatNumber(shown(stats.latest.lb))} ${unit}. Tap the number to type.`
              : 'Tap the number to type your weight.'}
          </p>
          {saved && (
            <p role="status" className="m-0 flex items-center justify-center gap-1.5 text-sm font-semibold text-[#1F7A73]">
              <Check size={16} aria-hidden />
              {saved}
            </p>
          )}
          <PrimaryButton onClick={() => void save()} disabled={!valid}>
            Save weight
          </PrimaryButton>
        </section>

        {stats.latest && (
          <section aria-labelledby="weight-progress" className={card}>
            <div className="flex items-center justify-between">
              <h2 id="weight-progress" className={cardTitle}>
                Progress
              </h2>
              <div role="group" aria-label="Range" className="inline-flex rounded-pill border border-border bg-mist p-[3px]">
                {RANGES.map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    aria-pressed={range === r.key}
                    onClick={() => setRange(r.key)}
                    className={`min-h-9 rounded-pill px-3 text-[13px] ${
                      range === r.key ? 'bg-surface font-semibold text-ink shadow-sm' : 'font-medium text-muted-text'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
            <dl className="m-0 grid grid-cols-3 gap-2">
              <div className="flex flex-col">
                <dt className="text-xs text-muted-text">Latest</dt>
                <dd className="m-0 font-display text-xl font-bold">{formatNumber(shown(stats.latest.lb))}</dd>
              </div>
              <div className="flex flex-col">
                <dt className="text-xs text-muted-text">vs previous</dt>
                <dd className="m-0 font-display text-xl font-bold">
                  {stats.changeFromPrevious !== undefined ? signed(toDisplayWeight(stats.changeFromPrevious, unit)) : '–'}
                </dd>
              </div>
              <div className="flex flex-col">
                <dt className="truncate text-xs text-muted-text">Since {stats.first ? formatShortDate(dayKeyToTime(stats.first.date)) : ''}</dt>
                <dd className="m-0 font-display text-xl font-bold">
                  {stats.changeSinceFirst !== undefined ? signed(toDisplayWeight(stats.changeSinceFirst, unit)) : '–'}
                </dd>
              </div>
            </dl>
            {points.length > 1 ? (
              <TrendLine
                points={points}
                axis
                height={170}
                label={`Weight, ${RANGES.find((r) => r.key === range)?.label}, from ${formatNumber(points[0]?.value ?? 0)} to ${formatNumber(points.at(-1)?.value ?? 0)} ${unit}`}
              />
            ) : (
              <p className="m-0 text-sm text-muted-text">The chart shows once there are two entries in this range.</p>
            )}
          </section>
        )}

        {rows.length > 0 && (
          <section aria-labelledby="weight-history" className={card}>
            <div className="flex items-center justify-between">
              <h2 id="weight-history" className={cardTitle}>
                History
              </h2>
              <span className="text-xs text-muted-text">
                {showAll ? 'All entries' : `Last ${Math.min(10, rows.length)} ${rows.length === 1 ? 'entry' : 'entries'}`} · {unit}
              </span>
            </div>
            <table aria-label="Weight entries" className="w-full border-collapse text-[15px] tabular-nums">
              <thead>
                <tr className="text-left text-xs text-muted-text">
                  <th scope="col" className="pb-1 font-semibold">Day</th>
                  <th scope="col" className="pb-1 font-semibold">Date</th>
                  <th scope="col" className="pb-1 text-right font-semibold">Weight</th>
                  <th scope="col" className="pb-1 text-right font-semibold">Change</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map(({ entry, change: c }) => {
                  const t = dayKeyToTime(entry.date)
                  return (
                    <tr key={entry.id} className="border-t border-border">
                      <td className="py-2 text-muted-text">{formatWeekday(t)}</td>
                      <td className="py-2">{formatShortDate(t)}</td>
                      <td className="py-2 text-right font-semibold">{formatNumber(shown(entry.lb))}</td>
                      <td className={`py-2 text-right ${c !== undefined && c < 0 ? 'font-semibold text-[#1F7A73]' : 'text-muted-text'}`}>
                        {c !== undefined ? signed(toDisplayWeight(c, unit)) : ''}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {rows.length > 10 && (
              <button type="button" onClick={() => setShowAll((s) => !s)} className="min-h-11 text-[15px] font-semibold text-primary">
                {showAll ? 'Show recent entries' : 'View older entries'}
              </button>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
