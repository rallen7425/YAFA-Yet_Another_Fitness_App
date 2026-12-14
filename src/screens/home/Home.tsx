import { useState } from 'react'
import { Link } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronLeft, ChevronRight, Dumbbell, Scale } from 'lucide-react'
import { Ring } from '../../components/charts'
import { InstallTip } from '../../components/InstallTip'
import { getSettings, listFinishedWorkouts, listWeights, setsForWorkouts } from '../../db/repo'
import type { Settings, Workout } from '../../db/schema'
import { formatCount, formatNumber, signed } from '../../domain/format'
import { goalProgress, weekStartOf, weekTotals, type GoalProgress } from '../../domain/goals'
import {
  dailyActivity,
  dayKeyToTime,
  exerciseCounts,
  formatDayDate,
  shiftWeek,
  weekRangeLabel,
  weightStats,
  workoutSummaryLine,
} from '../../domain/history'
import { toDisplayWeight } from '../../domain/units'
import { useNow } from '../../hooks/useNow'
import { paths } from '../../routes'

const card = 'flex flex-col gap-3.5 rounded-card border border-border bg-surface p-[18px]'
const cardTitle = 'm-0 text-[11px] font-bold tracking-[0.1em] text-muted-text uppercase'
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const RING: Record<GoalProgress['key'], { title: string; color: string }> = {
  workouts: { title: 'Workouts', color: 'var(--color-primary)' },
  minutes: { title: 'Time', color: 'var(--color-accent-teal)' },
  activeCal: { title: 'Active Cal', color: 'var(--color-accent-coral)' },
}

function greeting(now: number): string {
  const h = new Date(now).getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

function GoalRing({ g }: { g: GoalProgress }) {
  const { title, color } = RING[g.key]
  const center =
    g.key === 'workouts'
      ? { big: `${g.done}/${g.target}`, small: 'workouts', label: `${title}: ${g.done} of ${g.target}` }
      : g.key === 'minutes'
        ? { big: formatCount(g.done), small: `of ${formatCount(g.target)} min`, label: `${title}: ${formatCount(g.done)} of ${formatCount(g.target)} min` }
        : { big: formatCount(g.done), small: `of ${formatCount(g.target)}`, label: `${title}: ${formatCount(g.done)} of ${formatCount(g.target)}` }
  return (
    <div className="flex flex-col items-center gap-2">
      <Ring label={center.label} value={g.done} target={g.target} color={color}>
        <span className="font-display text-xl leading-none font-bold">{center.big}</span>
        <span className="mt-[3px] text-[11px] text-muted-text">{center.small}</span>
      </Ring>
      <span className="text-[13px] font-semibold">{title}</span>
    </div>
  )
}

function ActivityChart({ workouts, settings, now }: { workouts: Workout[]; settings: Settings; now: number }) {
  const [metric, setMetric] = useState<'time' | 'cal'>('time')
  const thisWeek = weekStartOf(now, settings.weekStart)
  const [week, setWeek] = useState(thisWeek)
  const days = dailyActivity(workouts, week, now)
  const values = days.map((d) => (metric === 'time' ? d.minutes : d.activeCal))
  const max = Math.max(metric === 'time' ? 60 : 450, ...values.map((v) => v ?? 0))
  const totals = weekTotals(workouts, week, settings.weekStart)
  const avg = totals.workouts ? (metric === 'time' ? totals.minutes : totals.activeCal) / totals.workouts : 0
  const isThisWeek = week === thisWeek
  const pill = (on: boolean) =>
    `min-h-9 rounded-pill px-3.5 text-[13px] ${on ? 'bg-surface font-semibold text-ink shadow-sm' : 'font-medium text-muted-text'}`
  const arrow = 'flex h-11 w-11 items-center justify-center rounded-pill border border-border bg-surface disabled:opacity-40'
  return (
    <section aria-labelledby="activity-title" className={card}>
      <div className="flex items-center justify-between">
        <h2 id="activity-title" className={cardTitle}>
          Activity
        </h2>
        <div role="group" aria-label="Chart metric" className="inline-flex rounded-pill border border-border bg-mist p-[3px]">
          <button type="button" aria-pressed={metric === 'time'} onClick={() => setMetric('time')} className={pill(metric === 'time')}>
            Time
          </button>
          <button type="button" aria-pressed={metric === 'cal'} onClick={() => setMetric('cal')} className={pill(metric === 'cal')}>
            Active Cal
          </button>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Previous week" onClick={() => setWeek(shiftWeek(week, -1, settings.weekStart))} className={arrow}>
          <ChevronLeft size={18} aria-hidden />
        </button>
        <span className="text-sm font-semibold">
          {isThisWeek ? `This week · ${weekRangeLabel(week)}` : weekRangeLabel(week)}
        </span>
        <button
          type="button"
          aria-label="Next week"
          disabled={isThisWeek}
          onClick={() => setWeek(shiftWeek(week, 1, settings.weekStart))}
          className={arrow}
        >
          <ChevronRight size={18} aria-hidden />
        </button>
      </div>
      <div className="flex h-[174px] items-end gap-2.5" aria-hidden>
        {days.map((d, i) => {
          const v = values[i]
          const future = v === null || v === undefined
          const h = future || v === 0 ? 6 : Math.max(10, Math.round((v / max) * 130))
          return (
            <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className="min-h-[14px] text-[11px] font-semibold text-muted-text">
                {future ? '' : v === 0 ? '0' : metric === 'time' ? `${v}m` : formatCount(v)}
              </span>
              <div
                style={{ height: h }}
                className={`w-full rounded-pill ${
                  future ? 'border-[1.5px] border-dashed border-border' : v === 0 ? 'bg-border' : d.today ? 'bg-[#7F95C2]' : 'bg-[#AFC0DE]'
                }`}
              />
              <span className={`text-xs ${d.today ? 'font-bold text-ink' : 'font-medium text-muted-text'}`}>{d.label}</span>
            </div>
          )
        })}
      </div>
      <p className="sr-only">
        {days
          .map((d, i) => {
            const v = values[i]
            const date = new Date(week)
            date.setDate(date.getDate() + i)
            const name = DAY_NAMES[date.getDay()] ?? d.label
            return v === null || v === undefined ? '' : `${name}: ${metric === 'time' ? `${v} min` : `${formatCount(v)} Active Cal`}`
          })
          .filter(Boolean)
          .join(', ')}
      </p>
      <div className="flex justify-between text-[13px] text-muted-text">
        <span className="font-semibold text-ink">
          {metric === 'time' ? `${formatCount(totals.minutes)} min` : `${formatCount(totals.activeCal)} Active Cal`}
        </span>
        {totals.workouts > 0 && (
          <span>{metric === 'time' ? `Avg ${formatCount(avg)} min per workout` : `Avg ${formatCount(avg)} cal per workout`}</span>
        )}
      </div>
    </section>
  )
}

/** Home (R18): weight row, weekly goal rings, activity chart, latest workout. */
export function Home() {
  const now = useNow()
  const settings = useLiveQuery(getSettings)
  const weights = useLiveQuery(listWeights)
  const workouts = useLiveQuery(listFinishedWorkouts)
  const latest = workouts?.[0]
  const latestCount = useLiveQuery(
    async () => (latest ? (exerciseCounts(await setsForWorkouts([latest.id])).get(latest.id) ?? 0) : 0),
    [latest?.id, latest?.updatedAt],
  )
  if (!settings || !weights || !workouts) return <p className="pt-6 text-muted-text">Opening…</p>

  const unit = settings.units.weight
  const stats = weightStats(weights)
  const goals = goalProgress(weekTotals(workouts, now, settings.weekStart), settings.goals)
  const weekFrom = weekStartOf(now, settings.weekStart)
  const first = DAY_NAMES[new Date(weekFrom).getDay()]
  const lastDay = DAY_NAMES[(new Date(weekFrom).getDay() + 6) % 7]
  const name = settings.name.trim()

  return (
    <div className="pb-6">
      <header className="flex flex-col gap-0.5 pt-5 pb-2">
        <span className="text-[13px] font-medium text-muted-text">
          {new Date(now).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
        </span>
        <h1 className="m-0 font-display text-[28px] font-bold tracking-[-0.02em]">
          {greeting(now)}
          {name ? `, ${name}` : ''}
        </h1>
      </header>

      <div className="flex flex-col gap-3 pt-2">
        <InstallTip dismissed={settings.installTipShown} />
        <Link
          to={paths.weight}
          aria-label={stats.latest ? `Weight, ${formatNumber(toDisplayWeight(stats.latest.lb, unit))} ${unit}` : 'Weight, record your weight'}
          className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-ink"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mist">
            <Scale size={18} aria-hidden />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-sm font-semibold">Weight</span>
            <span className="truncate text-xs text-muted-text">
              {stats.latest ? formatDayDate(dayKeyToTime(stats.latest.date)) : 'Tap to record your weight'}
              {stats.changeFromPrevious !== undefined && (
                <>
                  {' · '}
                  <span className={stats.changeFromPrevious < 0 ? 'font-semibold text-[#1F7A73]' : 'font-semibold'}>
                    {signed(toDisplayWeight(stats.changeFromPrevious, unit))} {unit}
                  </span>
                </>
              )}
            </span>
          </span>
          {stats.latest && (
            <span className="font-display text-2xl leading-none font-bold">
              {formatNumber(toDisplayWeight(stats.latest.lb, unit))} <span className="text-sm font-semibold text-muted-text">{unit}</span>
            </span>
          )}
          <ChevronRight size={18} aria-hidden className="shrink-0 text-muted-text" />
        </Link>

        <section aria-labelledby="goals-title" className={card}>
          <div className="flex items-center justify-between">
            <h2 id="goals-title" className={cardTitle}>
              <span className="sr-only">Weekly goals</span>
              <span aria-hidden>
                Weekly goals · {first}–{lastDay}
              </span>
            </h2>
            <Link to={paths.goals} className="flex min-h-11 items-center text-[13px] font-semibold text-primary">
              Edit goals
            </Link>
          </div>
          {goals.length ? (
            <div className="flex justify-around px-1">
              {goals.map((g) => (
                <GoalRing key={g.key} g={g} />
              ))}
            </div>
          ) : (
            <p className="m-0 text-sm text-muted-text">All weekly goals are turned off.</p>
          )}
        </section>

        <ActivityChart workouts={workouts} settings={settings} now={now} />

        <section aria-labelledby="latest-title" className={card}>
          <div className="flex items-center justify-between">
            <h2 id="latest-title" className={cardTitle}>
              Latest workout
            </h2>
            <Link to={paths.history} className="flex min-h-11 items-center text-[13px] font-semibold text-primary">
              All
            </Link>
          </div>
          {latest ? (
            <Link to={paths.pastWorkout(latest.id)} className="flex items-center gap-3.5 text-ink">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-primary-tint text-primary">
                <Dumbbell size={20} aria-hidden />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                <span className="truncate text-base font-semibold">{latest.templateName}</span>
                <span className="truncate text-[13px] text-muted-text">
                  {formatDayDate(latest.startedAt)} · {workoutSummaryLine(latest, latestCount ?? 0)}
                </span>
              </span>
              <ChevronRight size={18} aria-hidden className="shrink-0 text-muted-text" />
            </Link>
          ) : (
            <p className="m-0 text-sm text-muted-text">No workouts yet. Tap + to record one.</p>
          )}
        </section>
      </div>
    </div>
  )
}
