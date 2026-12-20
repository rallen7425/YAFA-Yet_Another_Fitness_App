import type { WeekDay, WeightEntry, Workout, WorkoutSet } from '../db/schema'
import { weekEndOf, weekStartOf, workoutMinutes } from './goals'
import { formatCount } from './format'

// Pure logic for Home (R18), History (R19) and Weight (R22).

const pad = (n: number) => String(n).padStart(2, '0')

/** Local calendar day as YYYY-MM-DD, as weight entries store it. */
export function dayKey(time: number): string {
  const d = new Date(time)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Local midnight of a YYYY-MM-DD day. */
export function dayKeyToTime(key: string): number {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1).getTime()
}

/** "Dec 5" */
export const formatShortDate = (time: number): string =>
  new Date(time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

/** "Sat, Dec 5" */
export const formatDayDate = (time: number): string =>
  new Date(time).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

/** "Sat" */
export const formatWeekday = (time: number): string => new Date(time).toLocaleDateString('en-US', { weekday: 'short' })

/** "Dec 6–12", or "Nov 29–Dec 5" across months. */
export function weekRangeLabel(start: number): string {
  const s = new Date(start)
  const e = new Date(start)
  e.setDate(e.getDate() + 6)
  const end = s.getMonth() === e.getMonth() ? String(e.getDate()) : formatShortDate(e.getTime())
  return `${formatShortDate(start)}–${end}`
}

type Named = Pick<Workout, 'name' | 'templateId' | 'templateName'>

/** The name to edit: its own, else its template's (older workouts), else empty (Blank workout). */
export const workoutName = (w: Named): string => w.name ?? (w.templateId ? w.templateName : '')

/** The name to show on Past workout, History and Home (item 11). */
export const workoutTitle = (w: Named): string => workoutName(w).trim() || 'Workout'

/** A name the user typed, not the one copied from the template (item 13). */
export const ownName = (w: Named): string | undefined =>
  w.name && !(w.templateId && w.name === w.templateName) ? w.name : undefined

export interface WeekGroup {
  start: number
  label: string
  /** Finished workouts in the week, newest first. */
  workouts: Workout[]
}

/** Finished workouts by week, newest week first: "This week", "Last week", then date ranges (R19). */
export function groupByWeek(workouts: readonly Workout[], weekStart: WeekDay, now: number): WeekGroup[] {
  const thisWeek = weekStartOf(now, weekStart)
  const lastWeek = weekStartOf(thisWeek - 1, weekStart)
  const groups = new Map<number, Workout[]>()
  const done = workouts.filter((w) => w.status === 'done').sort((a, b) => b.startedAt - a.startedAt)
  for (const w of done) {
    const start = weekStartOf(w.startedAt, weekStart)
    groups.set(start, [...(groups.get(start) ?? []), w])
  }
  return [...groups.entries()]
    .sort(([a], [b]) => b - a)
    .map(([start, list]) => ({
      start,
      label: start === thisWeek ? 'This week' : start === lastWeek ? 'Last week' : weekRangeLabel(start),
      workouts: list,
    }))
}

/** Exercises with at least one saved set, per workout. */
export function exerciseCounts(sets: readonly WorkoutSet[]): Map<string, number> {
  const ids = new Map<string, Set<string>>()
  for (const s of sets) ids.set(s.workoutId, (ids.get(s.workoutId) ?? new Set()).add(s.exerciseId))
  return new Map([...ids].map(([id, set]) => [id, set.size]))
}

/** "48 min · 380 cal · 6 exercises" (R19). Active Calories is left out if not entered. */
export function workoutSummaryLine(w: Workout, exercises: number): string {
  const parts = [`${workoutMinutes(w)} min`]
  if (w.watch.activeCal !== undefined) parts.push(`${formatCount(w.watch.activeCal)} cal`)
  parts.push(`${exercises} ${exercises === 1 ? 'exercise' : 'exercises'}`)
  return parts.join(' · ')
}

export interface DayActivity {
  label: string
  /** null for days still ahead. */
  minutes: number | null
  activeCal: number | null
  today: boolean
}

/** Minutes and Active Calories for each day of the week starting at `weekStartTime` (R18 chart). */
export function dailyActivity(workouts: readonly Workout[], weekStartTime: number, now: number): DayActivity[] {
  const todayStart = dayKeyToTime(dayKey(now))
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStartTime)
    d.setDate(d.getDate() + i)
    const from = d.getTime()
    d.setDate(d.getDate() + 1)
    const to = d.getTime()
    const label = new Date(from).toLocaleDateString('en-US', { weekday: 'narrow' })
    if (from > todayStart) return { label, minutes: null, activeCal: null, today: false }
    let minutes = 0
    let activeCal = 0
    for (const w of workouts) {
      if (w.status !== 'done' || w.startedAt < from || w.startedAt >= to) continue
      minutes += workoutMinutes(w)
      activeCal += w.watch.activeCal ?? 0
    }
    return { label, minutes, activeCal, today: from === todayStart }
  })
}

/** The week before or after, for the chart's arrows. */
export function shiftWeek(weekStartTime: number, by: number, weekStart: WeekDay): number {
  const d = new Date(weekStartTime)
  d.setDate(d.getDate() + 7 * by + 1)
  return weekStartOf(d.getTime(), weekStart)
}

export { weekEndOf }

const newestFirst = (entries: readonly WeightEntry[]) => [...entries].sort((a, b) => b.date.localeCompare(a.date))

export interface WeightStats {
  latest?: WeightEntry
  previous?: WeightEntry
  first?: WeightEntry
  changeFromPrevious?: number
  changeSinceFirst?: number
}

/** Latest weight, its change from the entry before, and the change since the first entry. */
export function weightStats(entries: readonly WeightEntry[]): WeightStats {
  const sorted = newestFirst(entries)
  const latest = sorted[0]
  if (!latest) return {}
  const previous = sorted[1]
  const first = sorted.at(-1)
  const stats: WeightStats = { latest, previous, first }
  if (previous) stats.changeFromPrevious = latest.lb - previous.lb
  if (first && first !== latest) stats.changeSinceFirst = latest.lb - first.lb
  return stats
}

export interface WeightRow {
  entry: WeightEntry
  /** Change from the entry before it; none for the first entry. */
  change?: number
}

/** Entries newest first, each with its change (R22). */
export function weightRows(entries: readonly WeightEntry[]): WeightRow[] {
  const sorted = newestFirst(entries)
  return sorted.map((entry, i) => {
    const before = sorted[i + 1]
    return before ? { entry, change: entry.lb - before.lb } : { entry }
  })
}

export type WeightRange = '10wk' | '6mo' | 'all'

/** Entries in the chart's range, oldest first. */
export function weightsInRange(entries: readonly WeightEntry[], range: WeightRange, now: number): WeightEntry[] {
  const from = new Date(dayKeyToTime(dayKey(now)))
  if (range === '10wk') from.setDate(from.getDate() - 70)
  else if (range === '6mo') from.setMonth(from.getMonth() - 6)
  const fromKey = range === 'all' ? '' : dayKey(from.getTime())
  return newestFirst(entries)
    .filter((e) => e.date >= fromKey)
    .reverse()
}
