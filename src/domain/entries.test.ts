import { describe, expect, it } from 'vitest'
import type { Section, WorkoutEntry } from '../db/schema'
import { groupBySection, insertEntry, loggedOnly, mergeTemplate, moveEntry, removeEntryAt, reorderEntry } from './entries'

const e = (section: Section, exerciseId: string): WorkoutEntry => ({ section, exerciseId, sets: 1, start: { kind: 'last' } })
const ids = (list: WorkoutEntry[]) => list.map((x) => x.exerciseId)
const base = [e('Warm-up', 'w1'), e('Warm-up', 'w2'), e('Strength', 's1'), e('Cardio', 'c1')]

describe('today’s list (R13, R14)', () => {
  it('adds an exercise at the end of its section', () => {
    expect(ids(insertEntry(base, e('Warm-up', 'w3')))).toEqual(['w1', 'w2', 'w3', 's1', 'c1'])
    expect(ids(insertEntry(base, e('Strength', 's2')))).toEqual(['w1', 'w2', 's1', 's2', 'c1'])
    expect(ids(insertEntry(base, e('Cardio', 'c2')))).toEqual(['w1', 'w2', 's1', 'c1', 'c2'])
  })

  it('adds into a section that is still empty, in section order', () => {
    const noStrength = [e('Warm-up', 'w1'), e('Cardio', 'c1')]
    expect(ids(insertEntry(noStrength, e('Strength', 's1')))).toEqual(['w1', 's1', 'c1'])
    expect(ids(insertEntry([e('Cardio', 'c1')], e('Warm-up', 'w1')))).toEqual(['w1', 'c1'])
    expect(ids(insertEntry([], e('Strength', 's1')))).toEqual(['s1'])
  })

  it('moves an exercise up or down within its section only', () => {
    expect(ids(moveEntry(base, 1, -1))).toEqual(['w2', 'w1', 's1', 'c1'])
    expect(ids(moveEntry(base, 1, 1))).toEqual(ids(base))
    expect(ids(moveEntry(base, 2, -1))).toEqual(ids(base))
  })

  it('removes one exercise', () => {
    expect(ids(removeEntryAt(base, 2))).toEqual(['w1', 'w2', 'c1'])
  })

  it('groups by section with each entry’s position', () => {
    const groups = groupBySection([e('Strength', 's1'), e('Warm-up', 'w1')])
    expect(groups.map((g) => [g.section, g.items.map((i) => i.index)])).toEqual([
      ['Warm-up', [1]],
      ['Strength', [0]],
    ])
  })

  it('switching template keeps exercises that already have saved sets', () => {
    const template = [e('Warm-up', 'w9'), e('Strength', 's9')]
    const merged = mergeTemplate(base, template, new Set(['s1', 'w9']))
    expect(ids(merged)).toEqual(['w9', 's9', 's1'])
  })

  it('drags an exercise to another place in its section, never across sections', () => {
    const list = [e('Warm-up', 'w1'), e('Warm-up', 'w2'), e('Warm-up', 'w3'), e('Strength', 's1')]
    expect(ids(reorderEntry(list, 'w3', 'w1'))).toEqual(['w3', 'w1', 'w2', 's1'])
    expect(ids(reorderEntry(list, 'w1', 'w3'))).toEqual(['w2', 'w3', 'w1', 's1'])
    expect(ids(reorderEntry(list, 'w1', 's1'))).toEqual(ids(list))
    expect(ids(reorderEntry(list, 'w1', 'missing'))).toEqual(ids(list))
  })
})

describe('past workout view (R20)', () => {
  it('keeps exercises with saved sets or cardio data, with their positions', () => {
    const groups = loggedOnly(groupBySection(base), new Set(['w2', 'c1']))
    expect(groups.map((g) => g.section)).toEqual(['Warm-up', 'Cardio'])
    expect(groups.map((g) => g.items.map((i) => [i.entry.exerciseId, i.index]))).toEqual([[['w2', 1]], [['c1', 3]]])
  })

  it('hides a section left with no logged exercises', () => {
    expect(loggedOnly(groupBySection(base), new Set(['s1'])).map((g) => g.section)).toEqual(['Strength'])
    expect(loggedOnly(groupBySection(base), new Set())).toEqual([])
  })
})
