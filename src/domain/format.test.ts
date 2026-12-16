import { describe, expect, it } from 'vitest'
import { formatDuration, formatSet, formatSetLine } from './format'

describe('formatSet (R11)', () => {
  it('writes each exercise type as the spec shows it', () => {
    expect(formatSet('Weights', { weight: 95, reps: 12 })).toBe('95 ×12')
    expect(formatSet('Bodyweight', { reps: 12 })).toBe('×12')
    expect(formatSet('Timed', { seconds: 45 })).toBe('0:45')
    expect(formatSet('Assisted', { weight: 60, reps: 10 })).toBe('A60 ×10')
    expect(formatSet('Cardio', { seconds: 20 * 60, distance: 1.1 })).toBe('20 min 1.10 mi')
  })

  it('keeps half pounds and drops a trailing .0', () => {
    expect(formatSet('Weights', { weight: 42.5, reps: 8 })).toBe('42.5 ×8')
    expect(formatSet('Weights', { weight: 40.0, reps: 8 })).toBe('40 ×8')
  })

  it('shows kg and km when chosen, from stored lb and miles (R3)', () => {
    const units = { weight: 'kg', distance: 'km' } as const
    expect(formatSet('Weights', { weight: 100, reps: 5 }, units)).toBe('45.4 ×5')
    expect(formatSet('Assisted', { weight: 60, reps: 10 }, units)).toBe('A27.2 ×10')
    expect(formatSet('Cardio', { seconds: 1200, distance: 1 }, units)).toBe('20 min 1.61 km')
  })

  it('writes timed sets of a minute or more as m:ss', () => {
    expect(formatDuration(300)).toBe('5:00')
    expect(formatDuration(65)).toBe('1:05')
    expect(formatDuration(3725)).toBe('1:02:05')
  })
})

describe('formatSetLine (R11, E1)', () => {
  const both = (R: object, L: object) => ({ setNo: 1, R, L })
  it('a two-sided set reads as before', () => {
    expect(formatSetLine('Weights', { setNo: 1, both: { weight: 95, reps: 12 } })).toBe('95 ×12')
  })
  it('matching sides show once', () => {
    expect(formatSetLine('Bodyweight', both({ reps: 10 }, { reps: 10 }))).toBe('×10')
    expect(formatSetLine('Timed', both({ seconds: 20 }, { seconds: 20 }))).toBe('0:20')
  })
  it('different sides show both, right first, for each type', () => {
    expect(formatSetLine('Weights', both({ weight: 25, reps: 10 }, { weight: 25, reps: 8 }))).toBe('25 ×10/8')
    expect(formatSetLine('Weights', both({ weight: 25, reps: 10 }, { weight: 20, reps: 10 }))).toBe('25/20 ×10')
    expect(formatSetLine('Assisted', both({ weight: 60, reps: 10 }, { weight: 60, reps: 8 }))).toBe('A60 ×10/8')
    expect(formatSetLine('Bodyweight', both({ reps: 10 }, { reps: 8 }))).toBe('×10/8')
    expect(formatSetLine('Timed', both({ seconds: 20 }, { seconds: 25 }))).toBe('0:20/0:25')
  })
  it('one side saved shows that side', () => {
    expect(formatSetLine('Bodyweight', { setNo: 1, R: { reps: 10 } })).toBe('×10')
    expect(formatSetLine('Bodyweight', { setNo: 1, L: { reps: 8 } })).toBe('×8')
  })
  it('converts units on both sides', () => {
    expect(formatSetLine('Weights', both({ weight: 22.0462, reps: 10 }, { weight: 22.0462, reps: 8 }), { weight: 'kg', distance: 'km' })).toBe('10 ×10/8')
  })
})
