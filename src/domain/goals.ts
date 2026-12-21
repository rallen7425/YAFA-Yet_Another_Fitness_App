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

/**
 * Whether a workout is long enough for the workouts goal (v2 R32). The Watch
 * time if entered, else the timer to the millisecond: 19:59 does not reach 20,
 * even though the minutes shown are rounded.
 */
export function countsTowardGoal(w: Pick<Workout, 'watch' | 'startedAt' | 'endedAt'>, minMinutes: number): boolean {
  if (w.watch.minutes !== undefined) return w.watch.minutes >= minMinutes
  return (w.endedAt ?? w.startedAt) - w.startedAt >= minMinutes * 60000
}

export interface WeekTotals {
  /** Every saved workout. */
  workouts: number
  /** Workouts long enough for the workouts goal (v2 R32). */
  counted: number
  minutes: number
  activeCal: number
}

/** Totals for finished workouts in the week containing `time`. */
export function weekTotals(
  workouts: readonly Workout[],
  time: number,
  weekStart: WeekDay,
  minMinutes: number,
): WeekTotals {
  const from = weekStartOf(time, weekStart)
  const to = weekEndOf(time, weekStart)
  const totals: WeekTotals = { workouts: 0, counted: 0, minutes: 0, activeCal: 0 }
  for (const w of workouts) {
    if (w.status !== 'done' || w.startedAt < from || w.startedAt >= to) continue
    totals.workouts += 1
    if (countsTowardGoal(w, minMinutes)) totals.counted += 1
    totals.minutes += workoutMinutes(w)
    totals.activeCal += w.watch.activeCal ?? 0
  }
  return totals
}

export type GoalKey = keyof Settings['goals']
const GOAL_KEYS: readonly GoalKey[] = ['workouts', 'minutes', 'activeCal']

export interface GoalProgress {
  key: GoalKey
  done: number
  target: number
}

/** Progress for each goal that is turned on, for Home's rings and History's "N of M". */
export function goalProgress(totals: WeekTotals, goals: Settings['goals']): GoalProgress[] {
  return GOAL_KEYS.filter((key) => goals[key].enabled).map((key) => ({
    key,
    done: key === 'workouts' ? totals.counted : totals[key],
    target: goals[key].target,
  }))
}

/** A goal target typed by the user: a whole number above zero, or undefined. */
export function parseTarget(text: string): number | undefined {
  const t = text.trim()
  if (!/^\d+$/.test(t)) return undefined
  const n = Number.parseInt(t, 10)
  return n > 0 ? n : undefined
}

/** The minimum workout time typed by the user: a whole number, 0 allowed (counts every workout), or undefined. */
export function parseMinimum(text: string): number | undefined {
  const t = text.trim()
  return /^\d+$/.test(t) ? Number.parseInt(t, 10) : undefined
}
