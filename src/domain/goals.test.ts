import { describe, expect, it } from 'vitest'
import type { Workout } from '../db/schema'
import { countsTowardGoal, goalProgress, parseMinimum, parseTarget, weekStartOf, weekTotals, workoutMinutes } from './goals'

// Local times. 2026-12-12 is a Saturday, 12-13 a Sunday, 12-14 a Monday.
const at = (day: number, hour = 9) => new Date(2026, 11, day, hour).getTime()

const workout = (day: number, watch: Workout['watch'], status: Workout['status'] = 'done'): Workout => ({
  id: `w${day}`,
  templateName: 'Upper Body Strength',
  status,
  startedAt: at(day),
  endedAt: at(day, 10),
  watch,
  entries: [],
  updatedAt: at(day),
})

describe('weekly goals (R24)', () => {
  const workouts = [
    workout(12, { minutes: 40, activeCal: 300 }),
    workout(13, { minutes: 50, activeCal: 400 }),
    workout(14, { minutes: 45, activeCal: 350 }),
  ]
  const monday = at(14, 18)

  it('starts the week on Sunday by default', () => {
    expect(new Date(weekStartOf(monday, 0)).getDate()).toBe(13)
    expect(weekTotals(workouts, monday, 0, 0)).toEqual({ workouts: 2, counted: 2, minutes: 95, activeCal: 750 })
  })

  it('respects a Monday week start', () => {
    expect(new Date(weekStartOf(monday, 1)).getDate()).toBe(14)
    expect(weekTotals(workouts, monday, 1, 0)).toEqual({ workouts: 1, counted: 1, minutes: 45, activeCal: 350 })
  })

  it('respects a Saturday week start', () => {
    expect(weekTotals(workouts, monday, 6, 0)).toEqual({ workouts: 3, counted: 3, minutes: 135, activeCal: 1050 })
  })

  it('counts a workout at midnight on the start day in that week', () => {
    const midnight = { ...workout(13, { minutes: 10 }), startedAt: new Date(2026, 11, 13, 0, 0).getTime() }
    expect(weekTotals([midnight], monday, 0, 0).workouts).toBe(1)
    expect(weekTotals([midnight], monday, 1, 0).workouts).toBe(0)
  })

  it('ignores a workout still in progress', () => {
    expect(weekTotals([workout(14, {}, 'active')], monday, 0, 0).workouts).toBe(0)
  })

  it('uses timer minutes when no Watch time was entered', () => {
    expect(workoutMinutes(workout(14, {}))).toBe(60)
  })

  it('reports only goals that are turned on', () => {
    const progress = goalProgress(
      { workouts: 3, counted: 2, minutes: 95, activeCal: 750 },
      {
        workouts: { target: 4, enabled: true },
        minutes: { target: 150, enabled: false },
        activeCal: { target: 1500, enabled: true },
      },
    )
    expect(progress).toEqual([
      { key: 'workouts', done: 2, target: 4 },
      { key: 'activeCal', done: 750, target: 1500 },
    ])
  })
})

describe('goal targets (R24)', () => {
  it('accepts whole numbers above zero', () => {
    expect(parseTarget('120')).toBe(120)
    expect(parseTarget(' 4 ')).toBe(4)
    expect(parseTarget('0')).toBeUndefined()
    expect(parseTarget('')).toBeUndefined()
    expect(parseTarget('abc')).toBeUndefined()
  })
})

describe('minimum workout time (v2 R24, R32)', () => {
  const timed = (ms: number, watch: Workout['watch'] = {}) => ({ watch, startedAt: 1000, endedAt: 1000 + ms })
  const min = (m: number, s = 0) => (m * 60 + s) * 1000

  it('needs the full minimum on the timer: 19:59 does not count, 20:00 does', () => {
    expect(countsTowardGoal(timed(min(19, 59)), 20)).toBe(false)
    expect(countsTowardGoal(timed(min(20)), 20)).toBe(true)
    expect(countsTowardGoal(timed(min(20, 1)), 20)).toBe(true)
    // Shown as 20 min, as in v1, but not counted.
    expect(workoutMinutes(timed(min(19, 40)))).toBe(20)
    expect(countsTowardGoal(timed(min(19, 40)), 20)).toBe(false)
  })

  it('uses the Watch time when it was entered', () => {
    expect(countsTowardGoal(timed(min(60), { minutes: 15 }), 20)).toBe(false)
    expect(countsTowardGoal(timed(min(1), { minutes: 20 }), 20)).toBe(true)
  })

  it('0 counts every workout', () => {
    expect(countsTowardGoal(timed(0), 0)).toBe(true)
  })

  it('leaves minutes and Active Calories alone', () => {
    const week = [workout(14, { minutes: 12, activeCal: 70 }), workout(15, { minutes: 25, activeCal: 200 })]
    expect(weekTotals(week, at(15), 0, 20)).toEqual({ workouts: 2, counted: 1, minutes: 37, activeCal: 270 })
  })

  it('accepts 0 or a whole number, not empty', () => {
    expect(parseMinimum('0')).toBe(0)
    expect(parseMinimum('20')).toBe(20)
    expect(parseMinimum('')).toBeUndefined()
  })
})
