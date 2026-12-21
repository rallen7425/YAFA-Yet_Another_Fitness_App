// A phone's data as v1 (Dexie version 2) left it: every table, and every kind of
// record v1 could write. Used by the upgrade tests (v2 plan section 3), in
// Vitest and in WebKit. Written out by hand on purpose: it must not follow the
// current schema.

const at = (day: number, hour = 18, minute = 0) => new Date(2026, 11, day, hour, minute).getTime()
const last = { kind: 'last' }
const t0 = at(1)

export const V2_STORES = {
  exercises: 'id, name, bodyPart',
  templates: 'id, name',
  workouts: 'id, status, startedAt',
  sets: 'id, workoutId, [exerciseId+savedAt]',
  weights: 'id, date',
  settings: 'id',
}

const ex = (id: string, name: string, bodyPart: string, type: string, extra = {}) => ({ id, name, bodyPart, type, ...extra, updatedAt: t0 })
const set = (id: string, workoutId: string, exerciseId: string, setNo: number, savedAt: number, values: object) => ({
  id,
  workoutId,
  exerciseId,
  setNo,
  ...values,
  savedAt,
  updatedAt: savedAt,
})

const lowerEntries = [
  { section: 'Warm-up', exerciseId: 'plank', sets: 1, start: last },
  { section: 'Strength', exerciseId: 'goblet', sets: 2, start: { kind: 'value', weight: 30 } },
  { section: 'Strength', exerciseId: 'calf', sets: 2, start: last },
  { section: 'Cardio', exerciseId: 'hills', sets: 0, start: last },
]

export const V2_DATA = {
  exercises: [
    ex('plank', 'Plank', 'Other', 'Timed'),
    ex('goblet', 'Goblet Squat', 'Legs', 'Weights'),
    ex('calf', 'Single Leg Calf Raises', 'Legs', 'Bodyweight', { oneSide: true }),
    ex('bench', 'Bench Press', 'Chest', 'Weights', { oneSide: false }),
    ex('dips', 'Assisted Dips', 'Triceps', 'Assisted'),
    ex('hills', 'Treadmill - Hill Intervals', 'Full body', 'Cardio'),
    ex('row', 'Rowing machine', 'Full body', 'Cardio'),
  ],
  templates: [
    { id: 't-lower', name: 'Lower Body Strength', entries: lowerEntries, lastUsedAt: at(10), updatedAt: t0 },
    { id: 't-mine', name: 'My short day', entries: [{ section: 'Strength', exerciseId: 'bench', sets: 3, start: last }], updatedAt: t0 },
  ],
  workouts: [
    {
      // An early v1 record: no name of its own.
      id: 'w-old',
      templateId: 't-lower',
      templateName: 'Lower Body Strength',
      status: 'done',
      startedAt: at(8),
      endedAt: at(8, 18, 50),
      watch: { minutes: 48, activeCal: 380, avgHr: 118 },
      entries: lowerEntries,
      updatedAt: at(8, 19),
    },
    {
      id: 'w-named',
      templateId: 't-lower',
      templateName: 'Lower Body Strength',
      name: 'Legs and hills',
      status: 'done',
      startedAt: at(10),
      endedAt: at(10, 19, 9),
      watch: { minutes: 69, activeCal: 570, avgHr: 120 },
      entries: lowerEntries.map((e) => (e.exerciseId === 'goblet' ? { ...e, done: true, note: 'Felt easy' } : e)),
      updatedAt: at(10, 20),
    },
    {
      // Blank workout, no Watch numbers: its length is the timer's.
      id: 'w-blank',
      templateName: 'Blank workout',
      status: 'done',
      startedAt: at(9, 7),
      endedAt: at(9, 7, 35),
      watch: {},
      entries: [{ section: 'Cardio', exerciseId: 'row', sets: 1, start: last }],
      updatedAt: at(9, 8),
    },
    {
      id: 'w-active',
      templateId: 't-mine',
      templateName: 'My short day',
      name: 'My short day',
      status: 'active',
      startedAt: at(11, 17),
      watch: {},
      entries: [{ section: 'Strength', exerciseId: 'bench', sets: 3, start: last }],
      updatedAt: at(11, 17),
    },
  ],
  sets: [
    set('s1', 'w-old', 'goblet', 1, at(8, 18, 5), { weight: 35, reps: 10 }),
    set('s2', 'w-old', 'hills', 1, at(8, 18, 40), { seconds: 1800, distance: 1.5, cardioKind: 'Treadmill', treadmillWorkout: 'Hill intervals' }),
    set('s3', 'w-named', 'plank', 1, at(10, 18, 2), { seconds: 45 }),
    set('s4', 'w-named', 'goblet', 1, at(10, 18, 5), { weight: 40, reps: 10 }),
    set('s5', 'w-named', 'goblet', 2, at(10, 18, 8), { weight: 40, reps: 8 }),
    set('s6', 'w-named', 'calf', 1, at(10, 18, 12), { reps: 15, side: 'R' }),
    set('s7', 'w-named', 'calf', 1, at(10, 18, 13), { reps: 12, side: 'L' }),
    set('s8', 'w-named', 'hills', 1, at(10, 18, 50), { seconds: 2040, distance: 1.67, cardioKind: 'Treadmill', treadmillWorkout: 'Hill intervals' }),
    set('s9', 'w-blank', 'row', 1, at(9, 7, 30), { seconds: 1200, distance: 2, cardioKind: 'Other', cardioName: 'Rowing machine' }),
    set('s10', 'w-active', 'bench', 1, at(11, 17, 5), { weight: 95, reps: 12 }),
  ],
  weights: [
    { id: 'kg1', date: '2026-12-01', lb: 218.4, updatedAt: t0 },
    { id: 'kg2', date: '2026-12-08', lb: 216, updatedAt: at(8) },
  ],
  settings: [
    {
      id: 'settings',
      name: 'Rick',
      units: { weight: 'lb', distance: 'mi' },
      goals: { workouts: { target: 4, enabled: true }, minutes: { target: 180, enabled: true }, activeCal: { target: 1200, enabled: false } },
      weekStart: 1,
      installTipShown: true,
      updatedAt: at(5),
    },
  ],
}
