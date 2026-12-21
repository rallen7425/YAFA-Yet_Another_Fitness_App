import {
  DEFAULT_MIN_WORKOUT_MINUTES,
  type BodyPart,
  type Exercise,
  type ExerciseType,
  type Section,
  type Settings,
  type Template,
  type TemplateEntry,
  type YafaDB,
} from './schema'

// Starter data from design/STARTER-TEMPLATES.md (R9).
// Strength exercises start at 2 sets, warm-up at 1. No default starting weight:
// every entry starts with "Same as last time", so the first time is entered by hand.

type SeedExercise = { name: string; bodyPart: BodyPart; type: ExerciseType }

export const STARTER_EXERCISES: SeedExercise[] = [
  { name: 'Stretch', bodyPart: 'Full body', type: 'Timed' },
  { name: 'Jumping Jacks', bodyPart: 'Full body', type: 'Bodyweight' },
  { name: 'High Knees', bodyPart: 'Legs', type: 'Timed' },
  { name: 'Push Ups', bodyPart: 'Chest', type: 'Bodyweight' },
  { name: 'Plank', bodyPart: 'Other', type: 'Timed' },
  { name: 'Side Plank', bodyPart: 'Other', type: 'Timed' },
  { name: 'Jump Squats', bodyPart: 'Legs', type: 'Bodyweight' },
  { name: 'Bend over DB Row', bodyPart: 'Back', type: 'Weights' },
  { name: 'Bench Press', bodyPart: 'Chest', type: 'Weights' },
  { name: 'Overhead DB Press', bodyPart: 'Shoulders', type: 'Weights' },
  { name: 'Bicep Curls EZ Curl', bodyPart: 'Biceps', type: 'Weights' },
  { name: 'Bench Dips - Bodyweight', bodyPart: 'Triceps', type: 'Bodyweight' },
  { name: 'Goblet Squat', bodyPart: 'Legs', type: 'Weights' },
  { name: 'Lunge - Bodyweight', bodyPart: 'Legs', type: 'Bodyweight' },
  { name: 'Stair Step up - Bodyweight', bodyPart: 'Legs', type: 'Bodyweight' },
  { name: 'Romanian DB Deadlift', bodyPart: 'Legs', type: 'Weights' },
  { name: 'Single Leg Calf Raises', bodyPart: 'Legs', type: 'Bodyweight' },
  { name: 'Treadmill - Hill Intervals', bodyPart: 'Full body', type: 'Cardio' },
  { name: 'Treadmill - Walk/jog Intervals', bodyPart: 'Full body', type: 'Cardio' },
]

type SeedTemplate = { name: string; entries: [Section, string][] }

export const STARTER_TEMPLATES: SeedTemplate[] = [
  {
    name: 'Upper Body Strength',
    entries: [
      ['Warm-up', 'Stretch'],
      ['Warm-up', 'Jumping Jacks'],
      ['Warm-up', 'High Knees'],
      ['Warm-up', 'Push Ups'],
      ['Warm-up', 'Plank'],
      ['Warm-up', 'Side Plank'],
      ['Strength', 'Bend over DB Row'],
      ['Strength', 'Bench Press'],
      ['Strength', 'Overhead DB Press'],
      ['Strength', 'Bicep Curls EZ Curl'],
      ['Strength', 'Bench Dips - Bodyweight'],
      ['Cardio', 'Treadmill - Hill Intervals'],
    ],
  },
  {
    name: 'Lower Body Strength',
    entries: [
      ['Warm-up', 'Stretch'],
      ['Warm-up', 'Jumping Jacks'],
      ['Warm-up', 'Jump Squats'],
      ['Warm-up', 'Plank'],
      ['Warm-up', 'Side Plank'],
      ['Strength', 'Goblet Squat'],
      ['Strength', 'Lunge - Bodyweight'],
      ['Strength', 'Stair Step up - Bodyweight'],
      ['Strength', 'Romanian DB Deadlift'],
      ['Strength', 'Single Leg Calf Raises'],
      ['Cardio', 'Treadmill - Walk/jog Intervals'],
    ],
  },
]

export const DEFAULT_SETS: Record<Section, number> = { 'Warm-up': 1, Strength: 2, Cardio: 0 }

export function defaultSettings(now: number): Settings {
  return {
    id: 'settings',
    name: '',
    units: { weight: 'lb', distance: 'mi' },
    // Placeholders until Rick enters his own targets in Weekly goals (R24).
    goals: {
      workouts: { target: 3, enabled: true },
      minutes: { target: 150, enabled: true },
      activeCal: { target: 1500, enabled: true },
    },
    minWorkoutMinutes: DEFAULT_MIN_WORKOUT_MINUTES,
    weekStart: 0,
    installTipShown: false,
    updatedAt: now,
  }
}

/** Writes the starter data. Runs once, when the database is first created. */
export async function seed(db: YafaDB, now = Date.now()): Promise<void> {
  const exercises: Exercise[] = STARTER_EXERCISES.map((e) => ({
    id: crypto.randomUUID(),
    ...e,
    updatedAt: now,
  }))
  const idByName = new Map(exercises.map((e) => [e.name, e.id]))

  const templates: Template[] = STARTER_TEMPLATES.map((t) => ({
    id: crypto.randomUUID(),
    name: t.name,
    entries: t.entries.map(([section, name]): TemplateEntry => {
      const exerciseId = idByName.get(name)
      if (!exerciseId) throw new Error(`Seed: unknown exercise ${name}`)
      return { section, exerciseId, sets: DEFAULT_SETS[section], start: { kind: 'last' } }
    }),
    updatedAt: now,
  }))

  await db.exercises.bulkAdd(exercises)
  await db.templates.bulkAdd(templates)
  await db.settings.add(defaultSettings(now))
}
