import type { Side, SetValues, StartWith } from '../db/schema'

// Set panel rules (R11, R12). No suggestions (F5): values only ever repeat
// the user's own numbers, or a start value they set in the template.

/** Only the numbers, without ids or other fields. */
export function valuesOf(s: SetValues): SetValues {
  const out: SetValues = {}
  if (s.weight !== undefined) out.weight = s.weight
  if (s.reps !== undefined) out.reps = s.reps
  if (s.seconds !== undefined) out.seconds = s.seconds
  if (s.distance !== undefined) out.distance = s.distance
  return out
}

/**
 * The numbers the set panel opens with for set `index` (0-based):
 * a saved set being edited; else the same set last time (or the last set
 * last time), else today's previous set, else blank; with the template's
 * start value, if one is set, taking the place of its own number.
 */
export function prefill(
  index: number,
  saved: readonly SetValues[],
  last: readonly (SetValues | undefined)[],
  start: StartWith,
): SetValues {
  const editing = saved[index]
  if (editing) return valuesOf(editing)
  const fromLast = last[index] ?? last[last.length - 1]
  const previous = saved[saved.length - 1]
  const base = fromLast ? valuesOf(fromLast) : previous ? valuesOf(previous) : {}
  // A template start value is one number (weight, reps or seconds); the rest comes from last time.
  return start.kind === 'value' ? { ...base, ...valuesOf(start) } : base
}

/**
 * The dashed marker in the Today column: "Log", "Set N", or none once the
 * planned sets are saved or the exercise is marked Done (R12). Done with
 * nothing saved still shows Log.
 */
export function nextSetMarker(savedCount: number, planned: number, done = false, started = savedCount > 0): string | null {
  // `started`: a one-side set with only one side saved counts as begun, not done (E1).
  if (savedCount >= planned || (done && started)) return null
  return started ? `Set ${savedCount + 1}` : 'Log'
}

/** How many rows the set panel shows: planned, last time's count, or one past today's, whichever is most. */
export function panelRowCount(planned: number, lastCount: number, savedCount: number): number {
  return Math.max(planned, lastCount, savedCount + 1)
}

// ---------- One side at a time (E1) ----------

interface Sided {
  setNo: number
  side?: Side
}

export const SIDES: readonly Side[] = ['R', 'L']
export const SIDE_NAME: Record<Side, string> = { R: 'Right', L: 'Left' }

/** Set order, with right before left within a set. A set with no side comes first. */
export function bySetOrder(a: Sided, b: Sided): number {
  const rank = (s: Sided) => (s.side === 'R' ? 1 : s.side === 'L' ? 2 : 0)
  return a.setNo - b.setNo || rank(a) - rank(b)
}

/** One set number: its right and left sides, or one set saved with no side (before the switch). */
export interface SetGroup<T> {
  setNo: number
  R?: T
  L?: T
  both?: T
}

/** Sets grouped by set number, in order. */
export function groupSets<T extends Sided>(sets: readonly T[]): SetGroup<T>[] {
  const groups = new Map<number, SetGroup<T>>()
  for (const s of [...sets].sort(bySetOrder)) {
    const g = groups.get(s.setNo) ?? { setNo: s.setNo }
    if (s.side) g[s.side] = s
    else g.both = s
    groups.set(s.setNo, g)
  }
  return [...groups.values()]
}

/** Done once both sides are saved; a set with no side is whole. */
export const isComplete = (g: SetGroup<unknown>): boolean => !!g.both || (!!g.R && !!g.L)

/** Sets that count as done: both sides saved, or saved with no side (R12, E1). */
export function completeCount(sets: readonly Sided[]): number {
  return groupSets(sets).filter(isComplete).length
}

/**
 * Sets that count toward the plan. With One side at a time off, sides saved
 * before it was switched off still make one set, not two (item 10).
 */
export const doneSetCount = (sets: readonly Sided[], oneSide: boolean): number =>
  oneSide ? completeCount(sets) : groupSets(sets).length

/** One set of numbers for a whole set: the set itself, or its right side (else left). */
export const wholeOf = <T>(g: SetGroup<T> | undefined): T | undefined => g?.both ?? g?.R ?? g?.L

/** One side of a set; a set with no side counts for both (Last per side, E1). */
export const sideOf = <T>(g: SetGroup<T> | undefined, side: Side): T | undefined => (g ? (g[side] ?? g.both) : undefined)

/** The next side to save: the first set and side not yet saved, right before left. */
export function nextSide(sets: readonly Sided[]): { setNo: number; side: Side } {
  const groups = groupSets(sets)
  for (let n = 1; ; n++) {
    const g = groups.find((x) => x.setNo === n)
    if (!g) return { setNo: n, side: 'R' }
    if (g.both) continue
    const missing = SIDES.find((s) => !g[s])
    if (missing) return { setNo: n, side: missing }
  }
}
