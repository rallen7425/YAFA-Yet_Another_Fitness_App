import { describe, expect, it } from 'vitest'
import { nextSetMarker, panelRowCount, prefill } from './sets'
import { formatElapsed } from './timer'

const last = [{ weight: 95, reps: 12 }, { weight: 95, reps: 10 }]
const same = { kind: 'last' } as const

describe('set panel (R12)', () => {
  it('prefills from the same set last time, then the last set last time', () => {
    expect(prefill(0, [], last, same)).toEqual({ weight: 95, reps: 12 })
    expect(prefill(1, [{ weight: 100, reps: 10 }], last, same)).toEqual({ weight: 95, reps: 10 })
    expect(prefill(2, [{ weight: 100, reps: 10 }, { weight: 100, reps: 9 }], last, same)).toEqual({ weight: 95, reps: 10 })
  })

  it('loads a saved set when editing it', () => {
    expect(prefill(0, [{ weight: 100, reps: 8 }], last, same)).toEqual({ weight: 100, reps: 8 })
  })

  it('uses a template start value when one is set', () => {
    expect(prefill(0, [], last, { kind: 'value', weight: 50, reps: 10 })).toEqual({ weight: 50, reps: 10 })
  })

  it('a start weight keeps last time’s reps (R7: the start value is one number)', () => {
    expect(prefill(0, [], last, { kind: 'value', weight: 50 })).toEqual({ weight: 50, reps: 12 })
    expect(prefill(0, [], [], { kind: 'value', weight: 50 })).toEqual({ weight: 50 })
  })

  it('never invents a number the first time (F5, R9)', () => {
    expect(prefill(0, [], [], same)).toEqual({})
    expect(prefill(1, [{ reps: 15 }], [], same)).toEqual({ reps: 15 })
  })

  it('shows Log, then Set N, then nothing once the planned sets are done (R11)', () => {
    expect(nextSetMarker(0, 2)).toBe('Log')
    expect(nextSetMarker(1, 2)).toBe('Set 2')
    expect(nextSetMarker(2, 2)).toBeNull()
  })

  it('shows no marker once the exercise is marked Done, unless nothing is saved yet (R11, R12)', () => {
    expect(nextSetMarker(1, 3, true)).toBeNull()
    expect(nextSetMarker(1, 3, false)).toBe('Set 2')
    expect(nextSetMarker(0, 2, true)).toBe('Log')
  })

  it('always offers one more row than saved in the panel', () => {
    expect(panelRowCount(2, 3, 0)).toBe(3)
    expect(panelRowCount(2, 0, 2)).toBe(3)
  })

  it('formats the timer', () => {
    expect(formatElapsed(34_000)).toBe('00:34')
    expect(formatElapsed(65 * 60_000 + 5000)).toBe('1:05:05')
  })
})
