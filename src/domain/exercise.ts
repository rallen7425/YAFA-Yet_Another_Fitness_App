import type { Exercise } from '../db/schema'
import { parseCardio } from './cardio'

/** What belongs to the exercise itself (R1), so it changes everywhere the exercise is used. */
export type ExerciseSettings = Required<Pick<Exercise, 'type' | 'bodyPart' | 'oneSide'>>

export const settingsOf = (e: Exercise): ExerciseSettings => ({ type: e.type, bodyPart: e.bodyPart, oneSide: !!e.oneSide })

export const sameSettings = (a: ExerciseSettings, b: ExerciseSettings): boolean =>
  a.type === b.type && a.bodyPart === b.bodyPart && a.oneSide === b.oneSide

/** The exercise's name with its settings: everything Edit exercise can change everywhere (v2 R1, R30). */
export type ExerciseDetails = ExerciseSettings & { name: string }

/**
 * Why a name can't be used, or undefined if it can (v2 R1). Case does not matter,
 * and an exercise may keep its own name. Cardio finds its exercise by name, so a
 * built-in cardio name would merge the two.
 */
export function nameProblem(name: string, exercises: Iterable<Pick<Exercise, 'id' | 'name'>>, selfId: string): string | undefined {
  const key = name.trim().toLowerCase()
  if (!key) return 'Enter a name.'
  let own = false
  let other: string | undefined
  for (const e of exercises) {
    if (e.name.toLowerCase() !== key) continue
    if (e.id === selfId) own = true
    else other = e.name
  }
  if (own) return undefined
  if (other !== undefined) return `You already have an exercise called ${other}.`
  return parseCardio(name).kind === 'Other' ? undefined : `${name.trim()} is a cardio type. Choose another name.`
}
