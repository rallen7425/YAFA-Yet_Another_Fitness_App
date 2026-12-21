import { describe, expect, it } from 'vitest'
import { nameProblem } from './exercise'
import { entrySummary, toStart, toStartValues } from './startWith'

const lb = { weight: 'lb', distance: 'mi' } as const
const kg = { weight: 'kg', distance: 'km' } as const
const typed = { weight: '40', reps: '10', seconds: '45', minutes: '20', distance: '1.5' }

describe('Start with (R7, v2 R30)', () => {
  it('holds weight and reps in a workout, weight only in a template (v2 plan D1)', () => {
    expect(toStart('Weights', typed, lb, true)).toEqual({ kind: 'value', weight: 40, reps: 10 })
    expect(toStart('Weights', typed, lb)).toEqual({ kind: 'value', weight: 40 })
    expect(toStart('Assisted', { ...typed, reps: '' }, lb, true)).toEqual({ kind: 'value', weight: 40 })
  })

  it('needs the value its type uses', () => {
    expect(toStart('Weights', { ...typed, weight: '' }, lb, true)).toBeUndefined()
    expect(toStart('Bodyweight', typed, lb, true)).toEqual({ kind: 'value', reps: 10 })
    expect(toStart('Bodyweight', { ...typed, reps: '0' }, lb)).toBeUndefined()
    expect(toStart('Timed', typed, lb)).toEqual({ kind: 'value', seconds: 45 })
  })

  it('shows a stored value back in the fields', () => {
    expect(toStartValues({ kind: 'value', weight: 40, reps: 10 }, lb)).toMatchObject({ weight: '40', reps: '10' })
    expect(toStartValues({ kind: 'last' }, lb).weight).toBe('')
    // Two decimals, as the log shows distance.
    expect(toStartValues({ kind: 'value', seconds: 1200, distance: 1.67 }, lb)).toMatchObject({ minutes: '20', distance: '1.67' })
  })

  it('writes the section editor line (v2 R13)', () => {
    const line = (sets: number, start: Parameters<typeof entrySummary>[0]['start'], type: Parameters<typeof entrySummary>[1], u: typeof lb | typeof kg = lb) =>
      entrySummary({ sets, start }, type, u)
    expect(line(3, { kind: 'last' }, 'Weights')).toBe('3 sets · Same as last time')
    expect(line(2, { kind: 'value', weight: 135, reps: 10 }, 'Weights')).toBe('2 sets · Start 135 lb ×10')
    expect(line(1, { kind: 'value', weight: 100 }, 'Weights', kg)).toBe('1 set · Start 45.4 kg')
    expect(line(2, { kind: 'value', weight: 60, reps: 8 }, 'Assisted')).toBe('2 sets · Start assist 60 lb ×8')
    expect(line(2, { kind: 'value', reps: 15 }, 'Bodyweight')).toBe('2 sets · Start ×15')
    expect(line(2, { kind: 'value', seconds: 45 }, 'Timed')).toBe('2 sets · Start 0:45')
    // A value left from another type says nothing.
    expect(line(2, { kind: 'value', seconds: 45 }, 'Weights')).toBe('2 sets · Same as last time')
    expect(line(0, { kind: 'last' }, 'Cardio')).toBe('Same as last time')
  })
})

describe('exercise names (v2 R1)', () => {
  const list = [
    { id: 'a', name: 'Goblet Squat' },
    { id: 'b', name: 'Bench Press' },
    { id: 'c', name: 'Bike' },
  ]
  it('allows a new name, its own name, and a change of case', () => {
    expect(nameProblem('Goblet Squat - DB', list, 'a')).toBeUndefined()
    expect(nameProblem('Goblet Squat', list, 'a')).toBeUndefined()
    expect(nameProblem(' goblet squat ', list, 'a')).toBeUndefined()
  })
  it('refuses empty, taken and cardio names', () => {
    expect(nameProblem('  ', list, 'a')).toBe('Enter a name.')
    expect(nameProblem('bench press', list, 'a')).toBe('You already have an exercise called Bench Press.')
    expect(nameProblem('Outdoor walk', list, 'a')).toBe('Outdoor walk is a cardio type. Choose another name.')
  })
})
