import type { Settings, WeekDay, Workout } from '../db/schema'

// R24: weekly goals for workouts, minutes and Active Calories, counted in
// weeks that begin on the day the user chose (Sunday by default).

/** Local midnight at the start of the week containing `time`. */
export function weekStartOf(time: number, weekStart: WeekDay): number {
  const d = new Date(time)
  d.setHours(0, 0, 0, 0)
  const back = (d.getDay() - weekStart + 7) % 7
  d.setDate(d.getDate() - back)
  return d.getTime()
}

/** Local midnight at the start of the following week. Uses dates, not 7 × 24h, so DST is safe. */
export function weekEndOf(time: number, weekStart: WeekDay): number {
  const d = new Date(weekStartOf(time, weekStart))
  d.setDate(d.getDate() + 7)
  return d.getTime()
}

/** Watch time if entered, otherwise the timer's start to end. */
export function workoutMinutes(w: Pick<Workout, 'watch' | 'startedAt' | 'endedAt'>): number {
  if (w.watch.minutes !== undefined) return w.watch.minutes
  if (w.endedAt === undefined) return 0
  return Math.round((w.endedAt - w.startedAt) / 60000)
}

export interface WeekTotals {
  workouts: number
  minutes: number
  activeCal: number
}

/** Totals for finished workouts in the week containing `time`. */
export function weekTotals(
  workouts: readonly Workout[],
  time: number,
  weekStart: WeekDay,
): WeekTotals {
  const from = weekStartOf(time, weekStart)
  const to = weekEndOf(time, weekStart)
  const totals: WeekTotals = { workouts: 0, minutes: 0, activeCal: 0 }
  for (const w of workouts) {
    if (w.status !== 'done' || w.startedAt < from || w.startedAt >= to) continue
    totals.workouts += 1
    totals.minutes += workoutMinutes(w)
    totals.activeCal += w.watch.activeCal ?? 0
  }
  return totals
}

export interface GoalProgress {
  key: keyof WeekTotals
  done: number
  target: number
}

/** Progress for each goal that is turned on, for Home's rings and History's "N of M". */
export function goalProgress(totals: WeekTotals, goals: Settings['goals']): GoalProgress[] {
  return (Object.keys(totals) as (keyof WeekTotals)[])
    .filter((key) => goals[key].enabled)
    .map((key) => ({ key, done: totals[key], target: goals[key].target }))
}

/** A goal target typed by the user: a whole number above zero, or undefined. */
export function parseTarget(text: string): number | undefined {
  const t = text.trim()
  if (!/^\d+$/.test(t)) return undefined
  const n = Number.parseInt(t, 10)
  return n > 0 ? n : undefined
}
