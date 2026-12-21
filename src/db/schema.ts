import Dexie, { type EntityTable } from 'dexie'

// Spec R1, R28 and plan section 3. Every record has a stable id and an
// updatedAt time (epoch ms) so a later intent can sync it to the cloud.
// Weights are stored in lb and distances in miles; see domain/units.ts.

export const BODY_PARTS = [
  'Chest',
  'Shoulders',
  'Back',
  'Biceps',
  'Triceps',
  'Legs',
  'Full body',
  'Other',
] as const
export type BodyPart = (typeof BODY_PARTS)[number]

export const EXERCISE_TYPES = ['Weights', 'Assisted', 'Bodyweight', 'Timed', 'Cardio'] as const
export type ExerciseType = (typeof EXERCISE_TYPES)[number]

export const SECTIONS = ['Warm-up', 'Strength', 'Cardio'] as const
export type Section = (typeof SECTIONS)[number]

export const CARDIO_KINDS = ['Treadmill', 'Outdoor walk', 'Bike', 'Other'] as const
export type CardioKind = (typeof CARDIO_KINDS)[number]

export const TREADMILL_WORKOUTS = ['Walk', 'Walk/jog intervals', 'Hill intervals'] as const
export type TreadmillWorkout = (typeof TREADMILL_WORKOUTS)[number]

export interface Exercise {
  id: string
  name: string
  bodyPart: BodyPart
  type: ExerciseType
  /** One side at a time (E1, R1): sets are saved per side. Missing on older records means two-sided. Not indexed. */
  oneSide?: boolean
  updatedAt: number
}

/** Right or left, for a one-side exercise (E1). */
export type Side = 'R' | 'L'

/** The numbers recorded for one set. Which fields are used depends on the exercise type. */
export interface SetValues {
  /** lb. Weights: the weight lifted. Assisted: the assist weight. */
  weight?: number
  reps?: number
  /** Timed: hold time. Cardio: total time. */
  seconds?: number
  /** miles, Cardio only */
  distance?: number
}

/** "Same as last time", or a set value (R7). Never a suggestion (F5). */
export type StartWith = { kind: 'last' } | ({ kind: 'value' } & SetValues)

export interface TemplateEntry {
  section: Section
  exerciseId: string
  /** Ignored for Cardio, which has no sets. */
  sets: number
  start: StartWith
}

export interface Template {
  id: string
  name: string
  /** Ordered; the log groups them by section. */
  entries: TemplateEntry[]
  lastUsedAt?: number
  updatedAt: number
}

export interface WorkoutEntry {
  section: Section
  exerciseId: string
  /** Sets planned for today, copied from the template. The log can add more. */
  sets: number
  start: StartWith
  /** Done in the set panel (R12, feedback 2026-12-15): no next-set marker. Missing on older records means not done. */
  done?: boolean
  /** Its name, type, body part or one side was changed from this workout (v2 R31): a material change, so Finish offers a new template. */
  edited?: true
  /** Free-text note for this exercise today (R11, feedback 2026-12-15). Missing means no note. */
  note?: string
}

export interface WatchSummary {
  minutes?: number
  activeCal?: number
  avgHr?: number
}

export interface Workout {
  id: string
  /** Kept for display only. The workout never reads the template again (R5, R8). */
  templateId?: string
  templateName: string
  /** The workout's own name (R16, item 11), from the template at first. Missing on Blank and older workouts: see workoutName(). Not indexed. */
  name?: string
  /** draft: opened and being set up, timer not started. active: started. done: saved. */
  status: 'draft' | 'active' | 'done'
  startedAt: number
  endedAt?: number
  watch: WatchSummary
  entries: WorkoutEntry[]
  updatedAt: number
}

export interface WorkoutSet extends SetValues {
  id: string
  workoutId: string
  exerciseId: string
  /** 1-based. Both sides of a one-side set share it. */
  setNo: number
  /** One-side exercises only (E1). Sets saved before the switch have none and count for both sides. Not indexed. */
  side?: Side
  cardioKind?: CardioKind
  treadmillWorkout?: TreadmillWorkout
  /** Cardio "Other": the name typed in. */
  cardioName?: string
  // From the treadmill's end screen (v2 R15), all optional. Kept off SetValues so
  // they are never prefilled from last time: they are results, not plans.
  /** percent */
  inclineAvg?: number
  inclineMax?: number
  /** mph */
  speedAvg?: number
  speedMax?: number
  /** ft */
  elevationFt?: number
  savedAt: number
  updatedAt: number
}

export interface WeightEntry {
  id: string
  /** Local calendar day, YYYY-MM-DD */
  date: string
  lb: number
  updatedAt: number
}

export interface Goal {
  target: number
  enabled: boolean
}

/** 0 = Sunday ... 6 = Saturday, as in Date.getDay() */
export type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** The minimum workout time until the user sets one (v2 R24). */
export const DEFAULT_MIN_WORKOUT_MINUTES = 20

export interface Settings {
  id: 'settings'
  name: string
  units: { weight: 'lb' | 'kg'; distance: 'mi' | 'km' }
  goals: { workouts: Goal; minutes: Goal; activeCal: Goal }
  /** Minutes a workout needs to count toward the workouts goal (v2 R24, R32). 0 counts every workout. */
  minWorkoutMinutes: number
  weekStart: WeekDay
  installTipShown: boolean
  updatedAt: number
}

export class YafaDB extends Dexie {
  exercises!: EntityTable<Exercise, 'id'>
  templates!: EntityTable<Template, 'id'>
  workouts!: EntityTable<Workout, 'id'>
  sets!: EntityTable<WorkoutSet, 'id'>
  weights!: EntityTable<WeightEntry, 'id'>
  settings!: EntityTable<Settings, 'id'>

  constructor(name = 'yafa') {
    super(name)
    // Never edit a version in place: add the next one with an upgrade.
    const stores = {
      exercises: 'id, name, bodyPart',
      templates: 'id, name',
      workouts: 'id, status, startedAt',
      sets: 'id, workoutId, [exerciseId+savedAt]',
      weights: 'id, date',
      settings: 'id',
    }
    this.version(1).stores(stores)
    // Version 2 (feedback round 1): workouts gain the 'draft' status. Before the
    // Start button, opening the log created a started workout; one with no saved
    // sets goes back to being set up. Same tables and indexes.
    this.version(2)
      .stores(stores)
      .upgrade(async (tx) => {
        const withSets = new Set<string>()
        await tx.table('sets').each((s: { workoutId: string }) => {
          withSets.add(s.workoutId)
        })
        await tx
          .table('workouts')
          .where('status')
          .equals('active')
          .modify((w: { id: string; status: string }) => {
            if (!withSets.has(w.id)) w.status = 'draft'
          })
      })
    // Version 3 (v2): settings gain the minimum workout time. Nothing else is
    // opened or rewritten; the other new fields are optional and start absent.
    this.version(3)
      .stores(stores)
      .upgrade(async (tx) => {
        await tx.table('settings').toCollection().modify((s: Partial<Settings>) => {
          s.minWorkoutMinutes ??= DEFAULT_MIN_WORKOUT_MINUTES
        })
      })
  }
}
