import { describe, expect, it } from 'vitest'
import type { WeightEntry, Workout, WorkoutSet } from '../db/schema'
import {
  dailyActivity,
  dayKey,
  dayKeyToTime,
  exerciseCounts,
  formatDayDate,
  groupByWeek,
  weekRangeLabel,
  weightRows,
  weightsInRange,
  weightStats,
  workoutName,
  workoutSummaryLine,
  workoutTitle,
} from './history'

// Local times. 2026-12-06 is a Sunday; 12-11 a Friday.
const at = (month: number, day: number, hour = 9) => new Date(2026, month - 1, day, hour).getTime()

const workout = (id: string, month: number, day: number, watch: Workout['watch'] = {}, status: Workout['status'] = 'done'): Workout => ({
  id,
  templateName: 'Upper Body Strength',
  status,
  startedAt: at(month, day),
  endedAt: at(month, day, 10),
  watch,
  entries: [],
  updatedAt: at(month, day),
})

const weight = (date: string, lb: number): WeightEntry => ({ id: date, date, lb, updatedAt: 0 })

describe('dates', () => {
  it('uses the local calendar day', () => {
    expect(dayKey(at(12, 5, 23))).toBe('2026-12-05')
    expect(new Date(dayKeyToTime('2026-12-05')).getDate()).toBe(5)
    expect(formatDayDate(at(12, 5))).toBe('Sat, Dec 5')
  })
  it('labels a week range, across months too', () => {
    expect(weekRangeLabel(at(12, 6, 0))).toBe('Dec 6–12')
    expect(weekRangeLabel(at(11, 29, 0))).toBe('Nov 29–Dec 5')
  })
})

describe('History groups workouts by week, newest first (R19)', () => {
  const now = at(12, 11, 18)
  const list = [
    workout('a', 12, 7),
    workout('b', 12, 10),
    workout('c', 12, 3),
    workout('d', 11, 20),
    workout('open', 12, 11, {}, 'active'),
  ]

  it('labels this week, last week, then date ranges', () => {
    const groups = groupByWeek(list, 0, now)
    expect(groups.map((g) => g.label)).toEqual(['This week', 'Last week', 'Nov 15–21'])
    expect(groups[0]?.workouts.map((w) => w.id)).toEqual(['b', 'a'])
    expect(groups[1]?.workouts.map((w) => w.id)).toEqual(['c'])
  })

  it('follows the chosen first day of the week', () => {
    // Weeks from Monday: Dec 7 to 13 is this week; Dec 3 is last week.
    const groups = groupByWeek(list, 1, now)
    expect(groups[0]?.workouts.map((w) => w.id)).toEqual(['b', 'a'])
    expect(groups[1]?.label).toBe('Last week')
  })

  it('leaves out workouts that are not finished', () => {
    expect(groupByWeek(list, 0, now).flatMap((g) => g.workouts).some((w) => w.id === 'open')).toBe(false)
  })
})

describe('workout rows', () => {
  const set = (workoutId: string, exerciseId: string): WorkoutSet =>
    ({ id: `${workoutId}${exerciseId}${Math.random()}`, workoutId, exerciseId, setNo: 1, savedAt: 0, updatedAt: 0 })

  it('counts the exercises with saved sets', () => {
    const counts = exerciseCounts([set('a', 'x'), set('a', 'x'), set('a', 'y'), set('b', 'x')])
    expect(counts.get('a')).toBe(2)
    expect(counts.get('b')).toBe(1)
  })

  it('counts only exercises with saved sets, not ones left empty in the list (R19, item 9)', () => {
    // Workout c planned five exercises but only two have sets; d has none.
    const counts = exerciseCounts([set('c', 'row'), set('c', 'row'), set('c', 'bench')])
    expect(counts.get('c')).toBe(2)
    expect(counts.get('d') ?? 0).toBe(0)
  })

  it('shows time, Active Calories and exercises, leaving out what is missing', () => {
    expect(workoutSummaryLine(workout('a', 12, 7, { minutes: 48, activeCal: 380 }), 6)).toBe('48 min · 380 cal · 6 exercises')
    expect(workoutSummaryLine(workout('a', 12, 7), 1)).toBe('60 min · 1 exercise')
  })
})

describe('Home activity chart (R18)', () => {
  const now = at(12, 11, 18)
  it('gives minutes and Active Calories per day, with days ahead left empty', () => {
    const days = dailyActivity(
      [workout('a', 12, 7, { minutes: 52, activeCal: 410 }), workout('b', 12, 7, { minutes: 10, activeCal: 50 }), workout('c', 12, 10, { minutes: 48, activeCal: 380 })],
      at(12, 6, 0),
      now,
    )
    expect(days.map((d) => d.label)).toEqual(['S', 'M', 'T', 'W', 'T', 'F', 'S'])
    expect(days.map((d) => d.minutes)).toEqual([0, 62, 0, 0, 48, 0, null])
    expect(days.map((d) => d.activeCal)).toEqual([0, 460, 0, 0, 380, 0, null])
    expect(days.findIndex((d) => d.today)).toBe(5)
  })
})

describe('weight (R18, R19, R22)', () => {
  const entries = [weight('2026-11-07', 216.4), weight('2026-12-05', 214.6), weight('2026-09-26', 221.4), weight('2026-11-28', 215.8)]

  it('gives the latest entry, its change, and the change since the first entry', () => {
    const s = weightStats(entries)
    expect(s.latest?.date).toBe('2026-12-05')
    expect(s.changeFromPrevious).toBeCloseTo(-1.2)
    expect(s.first?.date).toBe('2026-09-26')
    expect(s.changeSinceFirst).toBeCloseTo(-6.8)
  })

  it('handles no entries and one entry', () => {
    expect(weightStats([])).toEqual({})
    const one = weightStats([weight('2026-12-05', 214.6)])
    expect(one.latest?.lb).toBe(214.6)
    expect(one.changeFromPrevious).toBeUndefined()
    expect(one.changeSinceFirst).toBeUndefined()
  })

  it('lists entries newest first with the change from the one before', () => {
    const rows = weightRows(entries)
    expect(rows.map((r) => r.entry.date)).toEqual(['2026-12-05', '2026-11-28', '2026-11-07', '2026-09-26'])
    expect(rows[0]?.change).toBeCloseTo(-1.2)
    expect(rows[2]?.change).toBeCloseTo(-5)
    expect(rows[3]?.change).toBeUndefined()
  })

  it('picks the entries for a chart range, oldest first', () => {
    const now = at(12, 11)
    expect(weightsInRange(entries, '10wk', now).map((e) => e.date)).toEqual(['2026-11-07', '2026-11-28', '2026-12-05'])
    expect(weightsInRange(entries, 'all', now)).toHaveLength(4)
  })
})

describe('workout title (item 11)', () => {
  const old = { templateId: 't1', templateName: 'Upper Body Strength' }
  const blank = { templateName: 'Blank workout' }
  it('is the name, else the template name, else Workout', () => {
    expect(workoutTitle({ ...old, name: 'Upper + Walk' })).toBe('Upper + Walk')
    expect(workoutTitle(old)).toBe('Upper Body Strength')
    expect(workoutTitle(blank)).toBe('Workout')
    expect(workoutTitle({ ...blank, name: 'Treadmill walk' })).toBe('Treadmill walk')
  })
  it('the name field starts with the template name, or empty for Blank workout', () => {
    expect(workoutName(old)).toBe('Upper Body Strength')
    expect(workoutName(blank)).toBe('')
  })
})
