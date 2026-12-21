import {
  SECTIONS,
  type Exercise,
  type ExerciseType,
  type StartWith,
  type Template,
  type TemplateEntry,
  type Workout,
  type WorkoutSet,
} from '../db/schema'
import { workoutName } from './history'
import { groupSets } from './sets'

// Save as workout template (v2 R31).

const listOf = (entries: readonly Pick<TemplateEntry, 'section' | 'exerciseId'>[]): string =>
  SECTIONS.map((s) => entries.filter((e) => e.section === s).map((e) => e.exerciseId).join(',')).join('|')

/**
 * A material change from the template (v2 plan D2): an exercise added, removed or
 * moved, or its name, type, body part or one side changed from this workout.
 * Weights, reps, Start with, sets and notes are normal use. A deleted template
 * counts as changed; a Blank workout has nothing to differ from.
 */
export function workoutChanged(workout: Pick<Workout, 'templateId' | 'entries'>, template: Pick<Template, 'entries'> | undefined): boolean {
  if (!workout.templateId) return false
  if (!template) return true
  return workout.entries.some((e) => e.edited) || listOf(workout.entries) !== listOf(template.entries)
}

/** A template holds one start value, so reps set beside a weight stay behind (v2 plan D1). */
function templateStart(start: StartWith, type: ExerciseType | undefined): StartWith {
  if (start.kind === 'last') return { kind: 'last' }
  const { weight, reps, seconds } = start
  if (type === 'Weights' || type === 'Assisted') return weight !== undefined ? { kind: 'value', weight } : { kind: 'last' }
  if (type === 'Bodyweight') return reps !== undefined ? { kind: 'value', reps } : { kind: 'last' }
  if (type === 'Timed') return seconds !== undefined ? { kind: 'value', seconds } : { kind: 'last' }
  return { ...start }
}

/**
 * What the new template gets (flag F3): every exercise still in the workout, in
 * order; the sets saved, or planned if none were; and its Start with. Never notes,
 * recorded numbers or Done.
 */
export function templateEntriesFrom(
  workout: Pick<Workout, 'entries'>,
  sets: readonly WorkoutSet[],
  exercises: ReadonlyMap<string, Pick<Exercise, 'type'>>,
): TemplateEntry[] {
  return workout.entries.map((e) => {
    const saved = groupSets(sets.filter((s) => s.exerciseId === e.exerciseId)).length
    return {
      section: e.section,
      exerciseId: e.exerciseId,
      sets: e.section === 'Cardio' ? e.sets : saved || e.sets,
      start: templateStart(e.start, exercises.get(e.exerciseId)?.type),
    }
  })
}

export const templateNameTaken = (name: string, names: readonly string[]): boolean =>
  names.some((n) => n.trim().toLowerCase() === name.trim().toLowerCase())

/** "Lower Body Strength" gives "Lower Body Strength 2", and that gives "… 3", skipping names in use. */
export function nextTemplateName(name: string, names: readonly string[]): string {
  const numbered = /^(.*\S) (\d+)$/.exec(name.trim())
  const n = Number(numbered?.[2])
  const [base, from] = numbered?.[1] && n >= 2 ? [numbered[1], n + 1] : [name.trim(), 2]
  for (let i = from; ; i++) if (!templateNameTaken(`${base} ${i}`, names)) return `${base} ${i}`
}

/** The name the pop-up opens with: the original's, numbered; or a Blank workout's own name. */
export function suggestedTemplateName(
  workout: Pick<Workout, 'name' | 'templateId' | 'templateName'>,
  template: Pick<Template, 'name'> | undefined,
  names: readonly string[],
): string {
  if (workout.templateId) return nextTemplateName(template?.name ?? workout.templateName, names)
  const own = workoutName(workout).trim()
  return own && templateNameTaken(own, names) ? nextTemplateName(own, names) : own
}
