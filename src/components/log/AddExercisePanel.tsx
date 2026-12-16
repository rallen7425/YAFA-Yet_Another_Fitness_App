import { useState } from 'react'
import { addExercise } from '../../db/repo'
import {
  BODY_PARTS,
  EXERCISE_TYPES,
  SECTIONS,
  type BodyPart,
  type Exercise,
  type ExerciseType,
  type Section,
} from '../../db/schema'
import { BottomSheet } from '../BottomSheet'
import { inputClass, PrimaryButton, Select } from '../Field'
import { SwitchRow } from '../Switch'

interface Props {
  /** Where exercises go: today's list in the log, a past workout in Edit (R20), or a template in the editor. */
  target: 'today' | 'workout' | 'template'
  /** Exercises already in the list; they cannot be added twice. */
  existingIds: ReadonlySet<string>
  /** Adds the chosen exercise to the list. */
  onPick: (exerciseId: string, section: Section) => void | Promise<void>
  exercises: Exercise[]
  onClose: () => void
  /** Section Cardio goes to the cardio panel (R14). */
  onCardio: () => void
  /** Preselected section, when opened from a section's pencil. */
  initialSection?: Section
}

const NEW_TYPES = EXERCISE_TYPES.filter((t) => t !== 'Cardio')

/** Add exercise panel (R14): section, body part filter, search, or a new exercise. No catalog. */
export function AddExercisePanel({ target, existingIds, onPick, exercises, onClose, onCardio, initialSection }: Props) {
  const [section, setSection] = useState<Section>(initialSection ?? 'Strength')
  const [bodyPart, setBodyPart] = useState<BodyPart | 'All'>('All')
  const [q, setQ] = useState('')
  const [newBodyPart, setNewBodyPart] = useState<BodyPart>('Other')
  const [newType, setNewType] = useState<ExerciseType>('Weights')
  const [newOneSide, setNewOneSide] = useState(false)

  const query = q.trim().toLowerCase()
  const items = exercises.filter(
    (e) =>
      e.type !== 'Cardio' &&
      (bodyPart === 'All' || e.bodyPart === bodyPart) &&
      (!query || e.name.toLowerCase().includes(query)),
  )
  const exact = exercises.some((e) => e.name.toLowerCase() === query)
  const showNew = !!query && !exact

  const pick = async (id: string) => {
    await onPick(id, section)
    onClose()
  }
  const where = { today: 'today’s', workout: 'this workout’s', template: 'this template’s' }[target]
  const addLabel = { today: 'Add to today', workout: 'Add to this workout', template: 'Add to template' }[target]
  const inList = { today: 'In today’s list', workout: 'In this workout', template: 'In this template' }[target]

  const addNew = async () => {
    const ex = await addExercise({ name: q, bodyPart: newBodyPart, type: newType, ...(newOneSide ? { oneSide: true } : {}) })
    await pick(ex.id)
  }

  const chooseBodyPart = (v: string) => {
    setBodyPart(v as BodyPart | 'All')
    if (v !== 'All') setNewBodyPart(v as BodyPart)
  }

  return (
    <BottomSheet label="Add exercise" title="Add exercise" onClose={onClose} tall>
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="flex gap-2.5">
          <Select id="add-section" label="Section" value={section} onChange={(v) => setSection(v as Section)}>
            {SECTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
          {section !== 'Cardio' && (
            <Select id="add-bodypart" label="Body part" value={bodyPart} onChange={chooseBodyPart}>
              <option value="All">All</option>
              {BODY_PARTS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </Select>
          )}
        </div>

        {section === 'Cardio' ? (
          <>
            <p className="m-0 text-sm text-muted-text">Cardio opens the cardio panel: type, time and distance.</p>
            <PrimaryButton onClick={onCardio}>Choose cardio</PrimaryButton>
          </>
        ) : (
          <>
            <input
              type="search"
              aria-label="Search or type a new exercise"
              placeholder="Search or type a new exercise"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className={inputClass}
            />
          {showNew && (
            <div className="flex shrink-0 flex-col gap-2 rounded-[14px] border border-border bg-mist p-2.5">
                <span className="truncate text-[15px] font-semibold">New exercise: {q.trim()}</span>
                <div className="flex gap-2.5">
                  <Select id="new-bodypart" label="Body part" value={newBodyPart} onChange={(v) => setNewBodyPart(v as BodyPart)}>
                    {BODY_PARTS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </Select>
                  <Select id="new-type" label="Type" value={newType} onChange={(v) => setNewType(v as ExerciseType)}>
                    {NEW_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </Select>
                </div>
                <SwitchRow label="One side at a time" on={newOneSide} onChange={setNewOneSide} />
                <PrimaryButton compact onClick={() => void addNew()}>{addLabel}</PrimaryButton>
              </div>
            )}
            <div className="min-h-0 flex-1 overflow-y-auto">
              <ul aria-label="Exercises you have used" className="m-0 list-none p-0">
                {items.map((e) => {
                  const already = existingIds.has(e.id)
                  return (
                    <li key={e.id}>
                      <button
                        type="button"
                        disabled={already}
                        onClick={() => void pick(e.id)}
                        className="flex min-h-12 w-full items-center gap-2.5 border-b border-border bg-surface px-3 text-left text-ink disabled:text-muted-text"
                      >
                        <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{e.name}</span>
                        <span className="shrink-0 text-[13px] text-muted-text">
                          {already ? inList : `${bodyPart === 'All' ? `${e.bodyPart} · ` : ''}${e.type}`}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
            {!showNew && (
            <span className="text-[13px] text-muted-text">
              {items.length
                ? `Tap an exercise to add it to ${where} ${section === 'Warm-up' ? 'warm-up' : 'strength list'}.`
                : 'No match. Type a name to add a new exercise.'}
            </span>
            )}
          </>
        )}
      </div>
    </BottomSheet>
  )
}
