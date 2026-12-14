import { describe, expect, it } from 'vitest'
import { cardioExerciseName, cardioLabel, parseCardio } from './cardio'

describe('cardio choices (R15)', () => {
  it('names each choice', () => {
    expect(cardioExerciseName({ kind: 'Treadmill', treadmillWorkout: 'Hill intervals' })).toBe('Treadmill - Hill intervals')
    expect(cardioExerciseName({ kind: 'Bike' })).toBe('Bike')
    expect(cardioExerciseName({ kind: 'Other', name: ' Rowing machine ' })).toBe('Rowing machine')
  })

  it('reads the starter template names back, whatever the letter case', () => {
    expect(parseCardio('Treadmill - Hill Intervals')).toEqual({ kind: 'Treadmill', treadmillWorkout: 'Hill intervals' })
    expect(parseCardio('Treadmill - Walk/jog Intervals')).toEqual({ kind: 'Treadmill', treadmillWorkout: 'Walk/jog intervals' })
    expect(parseCardio('Outdoor walk')).toEqual({ kind: 'Outdoor walk' })
    expect(parseCardio('Rowing machine')).toEqual({ kind: 'Other', name: 'Rowing machine' })
  })

  it('round-trips every choice', () => {
    for (const c of [
      { kind: 'Treadmill', treadmillWorkout: 'Walk' },
      { kind: 'Outdoor walk' },
      { kind: 'Bike' },
      { kind: 'Other', name: 'Elliptical' },
    ] as const) {
      expect(parseCardio(cardioExerciseName(c))).toEqual(c)
    }
  })

  it('labels the log row as the canvas shows it', () => {
    expect(cardioLabel('Treadmill - Hill Intervals')).toEqual({ title: 'Hill intervals', sub: 'Treadmill' })
    expect(cardioLabel('Bike')).toEqual({ title: 'Bike', sub: '' })
  })
})
