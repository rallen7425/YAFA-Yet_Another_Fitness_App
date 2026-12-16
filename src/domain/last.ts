import type { Workout, WorkoutSet } from '../db/schema'
import { bySetOrder } from './sets'

// R2: "Last" is the most recent time an exercise was done in any finished
// workout, not the last use of the template. Workouts are ordered by when
// they started, so editing an old workout later (R20) does not make it "last".

export interface LastOptions {
  /** The workout being recorded or viewed; never its own "Last". */
  excludeWorkoutId?: string
  /** Only workouts that started before this time (R20: the session before it). */
  before?: number
}

/**
 * Given every set recorded for one exercise and the workouts they belong to,
 * returns the sets from the most recent qualifying workout, in set order.
 * Returns an empty list if the exercise has never been done.
 */
export function findLast(
  sets: readonly WorkoutSet[],
  workouts: ReadonlyMap<string, Pick<Workout, 'id' | 'status' | 'startedAt'>>,
  opts: LastOptions = {},
): WorkoutSet[] {
  let best: Pick<Workout, 'id' | 'startedAt'> | undefined
  for (const s of sets) {
    const w = workouts.get(s.workoutId)
    if (!w || w.status !== 'done' || w.id === opts.excludeWorkoutId) continue
    if (opts.before !== undefined && w.startedAt >= opts.before) continue
    if (!best || w.startedAt > best.startedAt) best = w
  }
  if (!best) return []
  const id = best.id
  return sets.filter((s) => s.workoutId === id).sort(bySetOrder)
}
