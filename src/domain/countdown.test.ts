import { describe, expect, it } from 'vitest'
import { atZero, beepSecond, elapsedSeconds, heldSeconds, remainingSeconds, ringShare, runningShare } from './countdown'

const T = 1_000_000

describe('countdown (R12, E2)', () => {
  it('counts down from the start time', () => {
    expect(remainingSeconds(45, T, T)).toBe(45)
    expect(remainingSeconds(45, T, T + 26_000)).toBe(19)
    expect(remainingSeconds(45, T, T + 26_400)).toBe(19)
    expect(remainingSeconds(45, T, T + 44_100)).toBe(1)
    expect(remainingSeconds(45, T, T + 45_000)).toBe(0)
  })

  it('keeps correct time across a gap while the app was in the background', () => {
    // No ticks for 30 seconds: the next reading is still right.
    expect(remainingSeconds(60, T, T + 30_000)).toBe(30)
    // Away past zero: it shows as stopped at zero when the app comes back.
    expect(atZero(60, T, T + 5 * 60_000)).toBe(true)
    expect(heldSeconds(60, T, T + 5 * 60_000)).toBe(60)
  })

  it('reaches zero at the planned length, not before', () => {
    expect(atZero(45, T, T + 44_999)).toBe(false)
    expect(atZero(45, T, T + 45_000)).toBe(true)
  })

  it('Stop early holds the whole seconds run', () => {
    expect(heldSeconds(45, T, T + 38_200)).toBe(38)
    expect(heldSeconds(45, T, T + 400)).toBe(0)
  })

  it('never runs backwards if the clock is behind the start', () => {
    expect(elapsedSeconds(T, T - 5000)).toBe(0)
    expect(remainingSeconds(45, T, T - 5000)).toBe(45)
  })

  it('fills the ring by share: nothing at 0, part, full, never past full', () => {
    expect(ringShare(0, 45)).toBe(0)
    expect(ringShare(38, 45)).toBeCloseTo(0.844, 3)
    expect(ringShare(45, 45)).toBe(1)
    expect(ringShare(60, 45)).toBe(1)
    expect(ringShare(10, 0)).toBe(0)
    expect(runningShare(45, T, T + 26_000)).toBeCloseTo(26 / 45, 5)
  })

  it('beeps on each of the last 3 seconds only', () => {
    expect([10, 4, 3, 2, 1, 0].map(beepSecond)).toEqual([null, null, 3, 2, 1, null])
  })
})
