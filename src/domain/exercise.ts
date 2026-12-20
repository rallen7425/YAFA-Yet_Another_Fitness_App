import type { Exercise } from '../db/schema'

/** What belongs to the exercise itself (R1), so it changes everywhere the exercise is used. */
export type ExerciseSettings = Required<Pick<Exercise, 'type' | 'bodyPart' | 'oneSide'>>

export const settingsOf = (e: Exercise): ExerciseSettings => ({ type: e.type, bodyPart: e.bodyPart, oneSide: !!e.oneSide })

export const sameSettings = (a: ExerciseSettings, b: ExerciseSettings): boolean =>
  a.type === b.type && a.bodyPart === b.bodyPart && a.oneSide === b.oneSide
