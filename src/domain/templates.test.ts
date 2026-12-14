import { describe, expect, it } from 'vitest'
import type { Section, TemplateEntry } from '../db/schema'
import { startLabel, templateSummary, typeAbbrev, usedLabel } from './templates'

const e = (section: Section): TemplateEntry => ({ section, exerciseId: Math.random().toString(), sets: 2, start: { kind: 'last' } })

describe('Workouts list (R4)', () => {
  it('summarises strength count, then warm-up and cardio if present', () => {
    expect(templateSummary([e('Warm-up'), e('Strength'), e('Strength'), e('Cardio')])).toBe('2 exercises · warm-up · cardio')
    expect(templateSummary([e('Strength')])).toBe('1 exercise')
    expect(templateSummary([])).toBe('No exercises yet')
    expect(templateSummary([e('Warm-up')])).toBe('0 exercises · warm-up')
  })

  it('says when a template was last used', () => {
    expect(usedLabel(undefined)).toBe('Not used yet')
    expect(usedLabel(new Date(2026, 11, 7, 9).getTime())).toBe('Used Dec 7')
  })
})

describe('Template editor columns (R7)', () => {
  it('abbreviates the type', () => {
    expect(['Weights', 'Assisted', 'Bodyweight', 'Timed', 'Cardio'].map((t) => typeAbbrev(t as never))).toEqual([
      'Wt', 'Asst', 'BW', 'Time', 'Cardio',
    ])
  })

  it('shows Last, or the start value suited to the type', () => {
    const lb = { weight: 'lb', distance: 'mi' } as const
    expect(startLabel('Weights', { kind: 'last' }, lb)).toBe('Last')
    expect(startLabel('Weights', { kind: 'value', weight: 25 }, lb)).toBe('25 lb')
    expect(startLabel('Assisted', { kind: 'value', weight: 60 }, lb)).toBe('A60')
    expect(startLabel('Bodyweight', { kind: 'value', reps: 12 }, lb)).toBe('×12')
    expect(startLabel('Timed', { kind: 'value', seconds: 45 }, lb)).toBe('0:45')
    expect(startLabel('Cardio', { kind: 'value', seconds: 1200, distance: 1.1 }, lb)).toBe('20 min')
    expect(startLabel('Weights', { kind: 'value', weight: 100 }, { weight: 'kg', distance: 'km' })).toBe('45.4 kg')
  })
})
