import { describe, expect, it } from 'vitest'
import { completeCount, doneSetCount, groupSets, nextSetMarker, nextSide, panelRowCount, prefill, sideOf, wholeOf } from './sets'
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

describe('one side at a time (E1)', () => {
  const s = (setNo: number, side?: 'R' | 'L', reps = 10) => ({ setNo, side, reps })

  it('groups sets by number, right before left, keeping old sets with no side whole', () => {
    const g = groupSets([s(2, 'L', 8), s(1), s(2, 'R')])
    expect(g.map((x) => x.setNo)).toEqual([1, 2])
    expect(g[0]?.both?.reps).toBe(10)
    expect([g[1]?.R?.reps, g[1]?.L?.reps]).toEqual([10, 8])
  })

  it('a set is done once both sides are saved; a set with no side counts whole', () => {
    expect(completeCount([s(1, 'R')])).toBe(0)
    expect(completeCount([s(1, 'R'), s(1, 'L')])).toBe(1)
    expect(completeCount([s(1), s(2, 'R'), s(2, 'L'), s(3, 'R')])).toBe(2)
  })

  it('the next side is right, then left, then the next set; a deleted side is filled first', () => {
    expect(nextSide([])).toEqual({ setNo: 1, side: 'R' })
    expect(nextSide([s(1, 'R')])).toEqual({ setNo: 1, side: 'L' })
    expect(nextSide([s(1, 'R'), s(1, 'L')])).toEqual({ setNo: 2, side: 'R' })
    expect(nextSide([s(1, 'L'), s(2, 'R'), s(2, 'L')])).toEqual({ setNo: 1, side: 'R' })
    expect(nextSide([s(1)])).toEqual({ setNo: 2, side: 'R' })
  })

  it('the marker counts sets, not side rows', () => {
    expect(nextSetMarker(completeCount([]), 2, false, false)).toBe('Log')
    // Set 1 right saved: set 1 is begun, not done.
    expect(nextSetMarker(completeCount([s(1, 'R')]), 2, false, true)).toBe('Set 1')
    expect(nextSetMarker(completeCount([s(1, 'R'), s(1, 'L')]), 2, false, true)).toBe('Set 2')
    expect(nextSetMarker(completeCount([s(1, 'R'), s(1, 'L'), s(2, 'R'), s(2, 'L')]), 2, false, true)).toBeNull()
    expect(nextSetMarker(0, 2, true, true)).toBeNull()
    expect(panelRowCount(2, 0, completeCount([s(1, 'R'), s(1, 'L'), s(2, 'R')]))).toBe(2)
  })

  it('Last is per side; a set saved before the switch shows on both sides', () => {
    const g = groupSets([s(1), s(2, 'R', 12), s(2, 'L', 9)])
    expect([sideOf(g[0], 'R')?.reps, sideOf(g[0], 'L')?.reps]).toEqual([10, 10])
    expect([sideOf(g[1], 'R')?.reps, sideOf(g[1], 'L')?.reps]).toEqual([12, 9])
    expect(sideOf(undefined, 'R')).toBeUndefined()
  })
})

describe('One side at a time switched off mid-workout (item 10)', () => {
  const sides = [{ setNo: 1, side: 'R' as const }, { setNo: 1, side: 'L' as const }, { setNo: 2, side: 'R' as const }]
  it('saved sides of one set count as one set, not two', () => {
    expect(doneSetCount(sides, true)).toBe(1)
    expect(doneSetCount(sides, false)).toBe(2)
    expect(doneSetCount([{ setNo: 1 }, { setNo: 2 }], false)).toBe(2)
  })
  it('a whole set starts from the right side', () => {
    expect(groupSets(sides).map(wholeOf)).toEqual([sides[0], sides[2]])
  })
})
