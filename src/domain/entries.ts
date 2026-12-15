import { SECTIONS, type Section, type WorkoutEntry } from '../db/schema'

// Today's list in the workout log: ordered entries, kept grouped by section
// (Warm-up, Strength, Cardio). Changes here apply to today only (R8, R13, R14).

const rank = (s: Section): number => SECTIONS.indexOf(s)

/** Adds an entry at the end of its section. */
export function insertEntry(entries: readonly WorkoutEntry[], entry: WorkoutEntry): WorkoutEntry[] {
  const out = [...entries]
  let at = out.length
  for (let i = out.length - 1; i >= 0; i--) {
    const e = out[i]
    if (e && rank(e.section) <= rank(entry.section)) {
      at = i + 1
      break
    }
    at = i
  }
  out.splice(at, 0, entry)
  return out
}

/** Swaps an entry with its neighbour in the same section. Out of range does nothing. */
export function moveEntry(entries: readonly WorkoutEntry[], index: number, dir: -1 | 1): WorkoutEntry[] {
  const out = [...entries]
  const current = out[index]
  if (!current) return out
  for (let j = index + dir; j >= 0 && j < out.length; j += dir) {
    const other = out[j]
    if (other?.section === current.section) {
      out[index] = other
      out[j] = current
      break
    }
  }
  return out
}

export function removeEntryAt(entries: readonly WorkoutEntry[], index: number): WorkoutEntry[] {
  return entries.filter((_, i) => i !== index)
}

export interface SectionGroup {
  section: Section
  items: { entry: WorkoutEntry; index: number }[]
}

/** Sections that have entries, in Warm-up, Strength, Cardio order. */
export function groupBySection(entries: readonly WorkoutEntry[]): SectionGroup[] {
  return SECTIONS.map((section) => ({
    section,
    items: entries.flatMap((entry, index) => (entry.section === section ? [{ entry, index }] : [])),
  })).filter((g) => g.items.length > 0)
}

/**
 * The list after picking another template mid-workout: the new template's
 * entries, plus any of today's entries that already have saved sets.
 */
export function mergeTemplate(
  current: readonly WorkoutEntry[],
  template: readonly WorkoutEntry[],
  keepExerciseIds: ReadonlySet<string>,
): WorkoutEntry[] {
  let out = structuredClone([...template])
  for (const e of current) {
    if (keepExerciseIds.has(e.exerciseId) && !out.some((x) => x.exerciseId === e.exerciseId)) {
      out = insertEntry(out, e)
    }
  }
  return out
}

/** Drag and drop: moves one exercise to another's place, within the same section only. */
export function reorderEntry<T extends WorkoutEntry>(entries: readonly T[], fromId: string, toId: string): T[] {
  const from = entries.findIndex((e) => e.exerciseId === fromId)
  const to = entries.findIndex((e) => e.exerciseId === toId)
  const a = entries[from]
  const b = entries[to]
  if (!a || !b || a.section !== b.section || from === to) return [...entries]
  const out = [...entries]
  out.splice(from, 1)
  out.splice(to, 0, a)
  return out
}

/**
 * Viewing a past workout (R20): only exercises with saved sets or cardio data
 * (cardio is saved as a set too). A section left with none drops out.
 */
export function loggedOnly(groups: readonly SectionGroup[], loggedIds: ReadonlySet<string>): SectionGroup[] {
  return groups
    .map((g) => ({ ...g, items: g.items.filter(({ entry }) => loggedIds.has(entry.exerciseId)) }))
    .filter((g) => g.items.length > 0)
}
