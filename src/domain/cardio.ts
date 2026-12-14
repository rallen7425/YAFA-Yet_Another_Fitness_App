import {
  CARDIO_KINDS,
  TREADMILL_WORKOUTS,
  type CardioKind,
  type TreadmillWorkout,
} from '../db/schema'

// R15: cardio is picked from a short list. Each choice is stored as its own
// Cardio exercise, so "Last" for cardio is the last time of that type.

export interface CardioChoice {
  kind: CardioKind
  /** Treadmill only */
  treadmillWorkout?: TreadmillWorkout
  /** Other only */
  name?: string
}

const TREADMILL = 'Treadmill - '

/** The exercise name a cardio choice is stored under. Empty for Other without a name. */
export function cardioExerciseName(c: CardioChoice): string {
  switch (c.kind) {
    case 'Treadmill':
      return `${TREADMILL}${c.treadmillWorkout ?? 'Walk'}`
    case 'Other':
      return (c.name ?? '').trim()
    default:
      return c.kind
  }
}

/** Reads a stored cardio exercise name back into a choice. */
export function parseCardio(exerciseName: string): CardioChoice {
  const lower = exerciseName.trim().toLowerCase()
  if (lower.startsWith(TREADMILL.toLowerCase())) {
    const rest = lower.slice(TREADMILL.length)
    const tw = TREADMILL_WORKOUTS.find((t) => t.toLowerCase() === rest)
    if (tw) return { kind: 'Treadmill', treadmillWorkout: tw }
  }
  const kind = CARDIO_KINDS.find((k) => k !== 'Other' && k !== 'Treadmill' && k.toLowerCase() === lower)
  if (kind) return { kind }
  return { kind: 'Other', name: exerciseName.trim() }
}

/** The two lines shown in the log's Exercise column. */
export function cardioLabel(exerciseName: string): { title: string; sub: string } {
  const c = parseCardio(exerciseName)
  if (c.kind === 'Treadmill') return { title: c.treadmillWorkout ?? 'Walk', sub: 'Treadmill' }
  if (c.kind === 'Other') return { title: c.name ?? '', sub: 'Other' }
  return { title: c.kind, sub: '' }
}
