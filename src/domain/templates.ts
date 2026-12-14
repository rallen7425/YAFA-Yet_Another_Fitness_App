import type { ExerciseType, StartWith, TemplateEntry } from '../db/schema'
import { cardioLines, formatDuration, formatNumber, type DisplayUnits } from './format'
import { toDisplayWeight } from './units'

// Workouts tab (R4, R7): the list's summary line and the editor's columns.

/** "5 exercises · warm-up · cardio": strength count, then the other sections present. */
export function templateSummary(entries: readonly TemplateEntry[]): string {
  if (entries.length === 0) return 'No exercises yet'
  const strength = entries.filter((e) => e.section === 'Strength').length
  const parts = [`${strength} ${strength === 1 ? 'exercise' : 'exercises'}`]
  if (entries.some((e) => e.section === 'Warm-up')) parts.push('warm-up')
  if (entries.some((e) => e.section === 'Cardio')) parts.push('cardio')
  return parts.join(' · ')
}

export function usedLabel(lastUsedAt: number | undefined): string {
  if (lastUsedAt === undefined) return 'Not used yet'
  return `Used ${new Date(lastUsedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
}

const ABBREV: Record<ExerciseType, string> = {
  Weights: 'Wt',
  Assisted: 'Asst',
  Bodyweight: 'BW',
  Timed: 'Time',
  Cardio: 'Cardio',
}

export const typeAbbrev = (t: ExerciseType): string => ABBREV[t]

/** The Start column: "Last", or the one start value suited to the type. */
export function startLabel(type: ExerciseType, start: StartWith, units: DisplayUnits): string {
  if (start.kind === 'last') return 'Last'
  const w = start.weight !== undefined ? formatNumber(toDisplayWeight(start.weight, units.weight)) : ''
  switch (type) {
    case 'Weights':
      return w ? `${w} ${units.weight}` : 'Last'
    case 'Assisted':
      return w ? `A${w}` : 'Last'
    case 'Bodyweight':
      return start.reps !== undefined ? `×${start.reps}` : 'Last'
    case 'Timed':
      return start.seconds !== undefined ? formatDuration(start.seconds) : 'Last'
    case 'Cardio':
      return cardioLines(start, units)[0] ?? 'Last'
  }
}
