import { describe, expect, it } from 'vitest'
import type { StartWith, TemplateEntry, WorkoutEntry, WorkoutSet } from '../db/schema'
import { nextTemplateName, suggestedTemplateName, templateEntriesFrom, workoutChanged } from './saveAsTemplate'

const last: StartWith = { kind: 'last' }
const entry = (exerciseId: string, section: TemplateEntry['section'] = 'Strength', more: Partial<WorkoutEntry> = {}): WorkoutEntry => ({
  exerciseId,
  section,
  sets: 2,
  start: last,
  ...more,
})
const template = { entries: [entry('w', 'Warm-up'), entry('a'), entry('b'), entry('c', 'Cardio')] }
const changed = (entries: WorkoutEntry[]) => workoutChanged({ templateId: 't', entries }, template)
const [w, a, b, c] = [entry('w', 'Warm-up'), entry('a'), entry('b'), entry('c', 'Cardio')]

describe('changed from its template (v2 R31, plan D2)', () => {
  it('counts an exercise added, removed, moved or edited', () => {
    expect(changed([w, a, b, c])).toBe(false)
    expect(changed([w, a, b, entry('d'), c])).toBe(true)
    expect(changed([w, a, c])).toBe(true)
    expect(changed([w, b, a, c])).toBe(true)
    expect(changed([w, a, entry('b', 'Strength', { edited: true }), c])).toBe(true)
  })

  it('does not count sets, Start with, notes or Done', () => {
    const used = entry('b', 'Strength', { sets: 4, start: { kind: 'value', weight: 40, reps: 10 }, note: 'Hard', done: true })
    expect(changed([w, a, used, c])).toBe(false)
  })

  it('counts a deleted template; a Blank workout has none to differ from', () => {
    expect(workoutChanged({ templateId: 't', entries: [a] }, undefined)).toBe(true)
    expect(workoutChanged({ entries: [a] }, undefined)).toBe(false)
  })
})

describe('what the new template gets (F3, plan D1)', () => {
  const set = (exerciseId: string, setNo: number, side?: 'R' | 'L'): WorkoutSet => ({
    id: `${exerciseId}${setNo}${side ?? ''}`, workoutId: 'x', exerciseId, setNo, side, savedAt: 0, updatedAt: 0,
  })
  const types = new Map([
    ['w', { type: 'Timed' as const }],
    ['a', { type: 'Weights' as const }],
    ['b', { type: 'Bodyweight' as const }],
    ['c', { type: 'Cardio' as const }],
  ])

  it('copies sets saved or planned, and Start with, without reps beside a weight', () => {
    const entries = [
      entry('w', 'Warm-up', { sets: 1, start: { kind: 'value', seconds: 45 } }),
      entry('a', 'Strength', { sets: 2, start: { kind: 'value', weight: 40, reps: 10 }, note: 'Hard', done: true, edited: true }),
      entry('b', 'Strength', { sets: 3, start: { kind: 'value', reps: 15 } }),
      entry('c', 'Cardio', { sets: 0 }),
    ]
    // Set 1 has both sides: one set, so a has 3.
    const sets = [set('a', 1, 'R'), set('a', 1, 'L'), set('a', 2), set('a', 3), set('c', 1)]
    expect(templateEntriesFrom({ entries }, sets, types)).toEqual([
      { exerciseId: 'w', section: 'Warm-up', sets: 1, start: { kind: 'value', seconds: 45 } },
      { exerciseId: 'a', section: 'Strength', sets: 3, start: { kind: 'value', weight: 40 } },
      { exerciseId: 'b', section: 'Strength', sets: 3, start: { kind: 'value', reps: 15 } },
      { exerciseId: 'c', section: 'Cardio', sets: 0, start: last },
    ])
  })
})

describe('the suggested name', () => {
  it('numbers the original, skipping names in use', () => {
    expect(nextTemplateName('Lower', ['Lower'])).toBe('Lower 2')
    expect(nextTemplateName('Lower', ['Lower', 'lower 2'])).toBe('Lower 3')
    expect(nextTemplateName('Lower 2', ['Lower', 'Lower 2'])).toBe('Lower 3')
    expect(nextTemplateName('Day 1', ['Day 1'])).toBe('Day 1 2')
  })
  it('uses a Blank workout’s own name', () => {
    expect(suggestedTemplateName({ name: 'Hotel gym', templateName: 'Blank workout' }, undefined, ['Lower'])).toBe('Hotel gym')
    expect(suggestedTemplateName({ templateName: 'Blank workout' }, undefined, [])).toBe('')
    expect(suggestedTemplateName({ templateId: 't', templateName: 'Lower' }, undefined, [])).toBe('Lower 2')
  })
})
