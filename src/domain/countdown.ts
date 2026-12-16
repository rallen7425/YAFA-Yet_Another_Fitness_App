// E2 timed exercise countdown (R12). Time comes from the start timestamp, not
// a counter, so it stays right if the phone sleeps or the app is in the
// background. Nothing here saves a set: at zero the panel waits for Save.

export type Countdown =
  /** Showing the planned time; − and + change it. */
  | { phase: 'ready' }
  /** Counting down from `planned` seconds since `startedAt` (epoch ms). */
  | { phase: 'running'; startedAt: number; planned: number }
  /** Stopped early or at zero; `planned` is what was run, for the ring's share. */
  | { phase: 'stopped'; planned: number }

/** Whole seconds since the start, never negative. */
export function elapsedSeconds(startedAt: number, now: number): number {
  return Math.max(0, (now - startedAt) / 1000)
}

/** Seconds left, rounded up so the display reads 0:01 until the last second is over. */
export function remainingSeconds(planned: number, startedAt: number, now: number): number {
  return Math.max(0, Math.ceil(planned - elapsedSeconds(startedAt, now) - 1e-9))
}

/** True once the countdown has run its full length (including while the app was away). */
export function atZero(planned: number, startedAt: number, now: number): boolean {
  return elapsedSeconds(startedAt, now) >= planned
}

/** The time held when stopped: whole seconds run, at most the planned length. */
export function heldSeconds(planned: number, startedAt: number, now: number): number {
  return Math.min(planned, Math.round(elapsedSeconds(startedAt, now)))
}

/** How much of the ring is filled, 0 to 1. Nothing is drawn at 0. */
export function ringShare(value: number, planned: number): number {
  return planned > 0 ? Math.min(1, Math.max(0, value / planned)) : 0
}

/** The ring while running: the share of the planned time that has passed. */
export function runningShare(planned: number, startedAt: number, now: number): number {
  return ringShare(elapsedSeconds(startedAt, now), planned)
}

/** Beep on each of the last 3 seconds: 3, 2, 1 left. Returns the second to beep for, or null. */
export function beepSecond(remaining: number): number | null {
  return remaining >= 1 && remaining <= 3 ? remaining : null
}
