import { useState } from 'react'
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react'
import { BottomSheet } from '../../components/BottomSheet'
import { inputClass, PrimaryButton, Select } from '../../components/Field'
import { ExerciseFields, ExerciseNameField } from '../../components/ExerciseFields'
import { SetsStepper } from '../../components/SetsStepper'
import { StartWithFields } from '../../components/StartWithFields'
import {
  CARDIO_KINDS,
  TREADMILL_WORKOUTS,
  type CardioKind,
  type Exercise,
  type ExerciseType,
  type StartWith,
  type TemplateEntry,
  type TreadmillWorkout,
} from '../../db/schema'
import { cardioExerciseName, parseCardio, type CardioChoice } from '../../domain/cardio'
import { nameProblem, sameSettings, settingsOf } from '../../domain/exercise'
import type { DisplayUnits } from '../../domain/format'
import { toStart, toStartValues, type StartValues } from '../../domain/startWith'

export interface TemplateExerciseResult {
  entry: TemplateEntry
  /** Changed name, type, body part or One side at a time, saved to the exercise with the template. */
  exerciseEdit?: Pick<Exercise, 'name' | 'type' | 'bodyPart' | 'oneSide'>
  /** Cardio only: the chosen cardio, which decides the row's exercise. */
  cardio?: CardioChoice
}

interface Props {
  /** edit: a row already in the template. new-cardio: adding cardio from Add exercise. */
  mode: 'edit' | 'new-cardio'
  entry: TemplateEntry
  exercise: Exercise
  /** Every exercise, with changes not saved yet, to keep names from repeating (v2 R1). */
  exercises: Iterable<Exercise>
  units: DisplayUnits
  canMoveUp: boolean
  canMoveDown: boolean
  onSave: (result: TemplateExerciseResult) => void
  onMove: (dir: -1 | 1) => void
  onRemove: () => void
  onClose: () => void
}

const RECORDS: Record<ExerciseType, string> = {
  Weights: 'weight × reps for each set',
  Assisted: 'assist weight × reps for each set',
  Bodyweight: 'reps for each set',
  Timed: 'time for each set',
  Cardio: 'time and distance',
}
/** Template exercise panel (R7): name, type, body part, sets, Start with, reorder fallback, remove. */
export function TemplateExercisePanel({
  mode,
  entry,
  exercise,
  exercises,
  units,
  canMoveUp,
  canMoveDown,
  onSave,
  onMove,
  onRemove,
  onClose,
}: Props) {
  const isCardio = exercise.type === 'Cardio'
  const [name, setName] = useState(exercise.name)
  const [settings, setSettings] = useState(() => settingsOf(exercise))
  const type = settings.type
  const [sets, setSets] = useState(Math.max(1, entry.sets))
  const [useValue, setUseValue] = useState(entry.start.kind === 'value')
  const [values, setValues] = useState<StartValues>(() => toStartValues(entry.start, units))
  const startCardio = isCardio ? parseCardio(exercise.name) : undefined
  const [kind, setKind] = useState<CardioKind>(startCardio?.kind ?? 'Treadmill')
  const [tw, setTw] = useState<TreadmillWorkout>(startCardio?.treadmillWorkout ?? 'Walk')
  const [otherName, setOtherName] = useState(startCardio?.kind === 'Other' ? (startCardio.name ?? '') : '')

  const start: StartWith | undefined = useValue ? toStart(type, values, units) : { kind: 'last' }
  const cardio: CardioChoice | undefined = isCardio
    ? { kind, treadmillWorkout: kind === 'Treadmill' ? tw : undefined, name: otherName }
    : undefined
  const problem = isCardio ? undefined : nameProblem(name, exercises, exercise.id)
  const canSave = !!start && !problem && (!cardio || !!cardioExerciseName(cardio))

  const save = () => {
    if (!start || problem) return
    const changed = name.trim() !== exercise.name || !sameSettings(settings, settingsOf(exercise))
    onSave({
      entry: { ...entry, sets: isCardio ? entry.sets : sets, start },
      exerciseEdit: !isCardio && changed ? { ...settings, name: name.trim() } : undefined,
      cardio,
    })
  }

  return (
    <BottomSheet
      label="Exercise in template"
      title={isCardio ? 'Cardio' : exercise.name}
      subtitle={isCardio ? undefined : `Records ${RECORDS[type]}`}
      onClose={onClose}
    >
      <div className="flex flex-col gap-3.5">
        {isCardio ? (
          <>
            <Select id="tpl-cardio-kind" label="Cardio type" value={kind} onChange={(v) => setKind(v as CardioKind)}>
              {CARDIO_KINDS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </Select>
            {kind === 'Treadmill' && (
              <Select id="tpl-cardio-tm" label="Treadmill workout" value={tw} onChange={(v) => setTw(v as TreadmillWorkout)}>
                {TREADMILL_WORKOUTS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            )}
            {kind === 'Other' && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="tpl-cardio-name" className="text-[13px] font-semibold text-muted-text">
                  Name
                </label>
                <input
                  id="tpl-cardio-name"
                  value={otherName}
                  placeholder="e.g. Rowing machine"
                  onChange={(e) => setOtherName(e.target.value)}
                  className={inputClass}
                />
              </div>
            )}
          </>
        ) : (
          <>
            <ExerciseNameField id="tpl-name" value={name} onChange={setName} error={problem} />
            <ExerciseFields
              idPrefix="tpl"
              value={settings}
              onChange={setSettings}
              hint={
                <span className="-mt-1.5 text-xs text-muted-text">
                  Name, type, body part and one side apply everywhere this exercise is used.
                </span>
              }
            />
            <SetsStepper sets={sets} onChange={setSets} />
          </>
        )}

        <StartWithFields
          idPrefix="tpl"
          type={type}
          units={units}
          useValue={useValue}
          onUseValue={setUseValue}
          values={values}
          onValues={setValues}
          hint={
            <span className="text-xs text-muted-text">
              Same as last time uses the most recent time you did this exercise, in any workout, even if it was skipped in
              this one.
            </span>
          }
        />

        <PrimaryButton onClick={save} disabled={!canSave}>
          {mode === 'new-cardio' ? 'Add to template' : 'Save'}
        </PrimaryButton>

        {mode === 'edit' && (
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              disabled={!canMoveUp}
              onClick={() => onMove(-1)}
              className="flex min-h-11 items-center gap-1.5 rounded-pill border border-border px-3.5 text-[15px] font-semibold disabled:opacity-40"
            >
              <ArrowUp size={16} aria-hidden />
              Move up
            </button>
            <button
              type="button"
              disabled={!canMoveDown}
              onClick={() => onMove(1)}
              className="flex min-h-11 items-center gap-1.5 rounded-pill border border-border px-3.5 text-[15px] font-semibold disabled:opacity-40"
            >
              <ArrowDown size={16} aria-hidden />
              Move down
            </button>
            <button
              type="button"
              onClick={onRemove}
              className="flex min-h-11 items-center gap-1.5 rounded-pill border border-border px-3.5 text-[15px] font-semibold"
            >
              <Trash2 size={16} aria-hidden />
              Remove from template
            </button>
          </div>
        )}
      </div>
    </BottomSheet>
  )
}
