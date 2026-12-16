import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCountdownBeeps } from './useBeep'
import { useWakeLock } from './useWakeLock'

afterEach(() => {
  vi.unstubAllGlobals()
})

function mockAudio() {
  const starts: number[] = []
  class FakeContext {
    currentTime = 0
    destination = {}
    resume = vi.fn(async () => {})
    close = vi.fn(async () => {})
    createOscillator() {
      return { frequency: { value: 0 }, connect: vi.fn(), start: () => starts.push(1), stop: vi.fn() }
    }
    createGain() {
      return { gain: { value: 0 }, connect: vi.fn() }
    }
  }
  vi.stubGlobal('AudioContext', FakeContext)
  return starts
}

describe('countdown beeps (E2)', () => {
  it('beeps three times in the last 3 seconds, once each, after the Start tap unlocks audio', () => {
    const starts = mockAudio()
    const { result, rerender } = renderHook(({ r }: { r: number | null }) => useCountdownBeeps(r), {
      initialProps: { r: 5 as number | null },
    })
    act(() => result.current.unlock())
    for (const r of [5, 4, 4, 3, 3, 3, 2, 1, 1, 0]) rerender({ r })
    expect(starts.length).toBe(3)
    // Restart: beeps again.
    for (const r of [45, 3, 2, 1]) rerender({ r })
    expect(starts.length).toBe(6)
  })

  it('stays silent without the unlocking tap, and when not running', () => {
    const starts = mockAudio()
    const { rerender } = renderHook(({ r }: { r: number | null }) => useCountdownBeeps(r), { initialProps: { r: 3 as number | null } })
    rerender({ r: 2 })
    rerender({ r: null })
    expect(starts.length).toBe(0)
  })
})

describe('screen wake lock (E2)', () => {
  it('asks while running and releases on stop', async () => {
    const release = vi.fn(async () => {})
    const request = vi.fn(async () => ({ released: false, release }))
    vi.stubGlobal('navigator', { ...navigator, wakeLock: { request } })
    const { rerender, unmount } = renderHook(({ on }: { on: boolean }) => useWakeLock(on), { initialProps: { on: false } })
    expect(request).not.toHaveBeenCalled()
    rerender({ on: true })
    await act(async () => {})
    expect(request).toHaveBeenCalledWith('screen')
    rerender({ on: false })
    expect(release).toHaveBeenCalledTimes(1)
    unmount()
  })

  it('releases when the panel closes while running, and does nothing without the API', async () => {
    const release = vi.fn(async () => {})
    vi.stubGlobal('navigator', { ...navigator, wakeLock: { request: vi.fn(async () => ({ released: false, release })) } })
    const { unmount } = renderHook(() => useWakeLock(true))
    await act(async () => {})
    unmount()
    expect(release).toHaveBeenCalledTimes(1)
    vi.stubGlobal('navigator', { ...navigator, wakeLock: undefined })
    expect(() => renderHook(() => useWakeLock(true)).unmount()).not.toThrow()
  })
})
