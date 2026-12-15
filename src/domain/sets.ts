import type { SetValues, StartWith } from '../db/schema'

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
  last: readonly SetValues[],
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
export function nextSetMarker(savedCount: number, planned: number, done = false): string | null {
  if (savedCount >= planned || (done && savedCount > 0)) return null
  return savedCount === 0 ? 'Log' : `Set ${savedCount + 1}`
}

/** How many rows the set panel shows: planned, last time's count, or one past today's, whichever is most. */
export function panelRowCount(planned: number, lastCount: number, savedCount: number): number {
  return Math.max(planned, lastCount, savedCount + 1)
}
