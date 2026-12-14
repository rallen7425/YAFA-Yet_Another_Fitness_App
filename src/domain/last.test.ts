import { describe, expect, it } from 'vitest'
import type { Workout, WorkoutSet } from '../db/schema'
import { findLast } from './last'

const DAY = 86_400_000
type W = Pick<Workout, 'id' | 'status' | 'startedAt'>
const w = (id: string, day: number, status: W['status'] = 'done'): W => ({ id, status, startedAt: day * DAY })
const set = (workoutId: string, setNo: number, weight: number, savedDay: number): WorkoutSet => ({
  id: `${workoutId}-${setNo}`,
  workoutId,
  exerciseId: 'lat',
  setNo,
  weight,
  reps: 10,
  savedAt: savedDay * DAY,
  updatedAt: savedDay * DAY,
})

describe('findLast (R2)', () => {
  const workouts = new Map([w('a', 1), w('b', 3), w('c', 5)].map((x) => [x.id, x]))

  it('picks the most recent workout and returns its sets in order', () => {
    const sets = [set('a', 1, 80, 1), set('b', 2, 90, 3), set('b', 1, 85, 3)]
    expect(findLast(sets, workouts).map((s) => s.weight)).toEqual([85, 90])
  })

  it('orders by when the workout started, not when a set was last saved', () => {
    // Workout a was edited on day 9 (R20); it is still older than b.
    const sets = [set('a', 1, 80, 9), set('b', 1, 85, 3)]
    expect(findLast(sets, workouts).map((s) => s.workoutId)).toEqual(['b'])
  })

  it('skips the workout being recorded and workouts not finished', () => {
    const map = new Map([...workouts, ['d', w('d', 7, 'active')]])
    const sets = [set('b', 1, 85, 3), set('c', 1, 95, 5), set('d', 1, 99, 7)]
    expect(findLast(sets, map, { excludeWorkoutId: 'c' }).map((s) => s.workoutId)).toEqual(['b'])
  })

  it('looks only before a past workout when viewing it (R20)', () => {
    const sets = [set('a', 1, 80, 1), set('b', 1, 85, 3), set('c', 1, 95, 5)]
    expect(findLast(sets, workouts, { before: 5 * DAY, excludeWorkoutId: 'c' })[0]?.workoutId).toBe('b')
  })

  it('returns nothing for an exercise never done', () => {
    expect(findLast([], workouts)).toEqual([])
  })
})
