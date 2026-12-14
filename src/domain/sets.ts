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
 * a saved set being edited; else the template's start value; else the same
 * set last time (or the last set last time); else today's previous set; else blank.
 */
export function prefill(
  index: number,
  saved: readonly SetValues[],
  last: readonly SetValues[],
  start: StartWith,
): SetValues {
  const editing = saved[index]
  if (editing) return valuesOf(editing)
  if (start.kind === 'value') return valuesOf(start)
  const fromLast = last[index] ?? last[last.length - 1]
  if (fromLast) return valuesOf(fromLast)
  const previous = saved[saved.length - 1]
  return previous ? valuesOf(previous) : {}
}

/** The dashed marker in the Today column: "Log", "Set N", or none once the planned sets are done. */
export function nextSetMarker(savedCount: number, planned: number): string | null {
  if (savedCount >= planned) return null
  return savedCount === 0 ? 'Log' : `Set ${savedCount + 1}`
}

/** How many rows the set panel shows: planned, last time's count, or one past today's, whichever is most. */
export function panelRowCount(planned: number, lastCount: number, savedCount: number): number {
  return Math.max(planned, lastCount, savedCount + 1)
}
