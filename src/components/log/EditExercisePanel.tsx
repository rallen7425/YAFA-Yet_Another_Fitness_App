import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { removeEntry, saveWorkoutExercise } from '../../db/repo'
import type { Exercise, WorkoutEntry, WorkoutSet } from '../../db/schema'
import { nameProblem, settingsOf } from '../../domain/exercise'
import type { DisplayUnits } from '../../domain/format'
import { groupSets } from '../../domain/sets'
import { toStart, toStartValues } from '../../domain/startWith'
import { BottomSheet } from '../BottomSheet'
import { ExerciseFields, ExerciseNameField } from '../ExerciseFields'
import { PrimaryButton } from '../Field'
import { SetsStepper } from '../SetsStepper'
import { StartWithFields } from '../StartWithFields'

const groupTitle = 'm-0 text-[13px] font-bold tracking-[0.08em] text-primary-hover uppercase'

interface Props {
  workoutId: string
  entry: WorkoutEntry
  exercise: Exercise
  /** Every exercise, to keep names from repeating. */
  exercises: Iterable<Exercise>
  /** Its sets saved in this workout. */
  saved: WorkoutSet[]
  units: DisplayUnits
  /** A past workout: say "this workout" instead of "today". */
  past?: boolean
  /** Back to the section editor. */
  onClose: () => void
}

/**
 * Edit exercise from a workout (v2 R30). This exercise: name, type, body part and
 * one side, everywhere it is used. This workout: sets and Start with, never the
 * template (R8).
 */
export function EditExercisePanel({ workoutId, entry, exercise, exercises, saved, units, past, onClose }: Props) {
  const savedSets = groupSets(saved).length
  const min = Math.max(1, savedSets)
  const [name, setName] = useState(exercise.name)
  const [settings, setSettings] = useState(() => settingsOf(exercise))
  const [sets, setSets] = useState(Math.max(min, entry.sets))
  const [useValue, setUseValue] = useState(entry.start.kind === 'value')
  const [values, setValues] = useState(() => toStartValues(entry.start, units))
  const [confirming, setConfirming] = useState(false)

  const problem = nameProblem(name, exercises, exercise.id)
  const start = useValue ? toStart(settings.type, values, units, true) : ({ kind: 'last' } as const)
  const today = past ? '' : ' today'

  const save = async () => {
    if (problem || !start) return
    await saveWorkoutExercise(workoutId, exercise.id, { ...settings, name }, { sets, start })
    onClose()
  }
  const remove = async () => {
    await removeEntry(workoutId, exercise.id)
    onClose()
  }

  return (
    <BottomSheet label="Edit exercise" title={exercise.name} subtitle="Edit exercise" onClose={onClose}>
      <div className="flex flex-col gap-3.5">
        <div>
          <h3 className={groupTitle}>This exercise</h3>
          <p className="m-0 text-[13px] text-muted-text">Applies everywhere it is used. Sets already saved keep their numbers.</p>
        </div>
        <ExerciseNameField id="edit-name" value={name} onChange={setName} error={problem} />
        <ExerciseFields
          idPrefix="edit"
          value={settings}
          onChange={setSettings}
          typeLocked={saved.length > 0}
          hint={
            saved.length > 0 && (
              <span className="-mt-1.5 text-xs text-muted-text">
                Type is locked while sets are saved{past ? ' in this workout' : today}.
              </span>
            )
          }
        />
        <div className="border-t border-border pt-3.5">
          <h3 className={groupTitle}>This workout</h3>
          <p className="m-0 text-[13px] text-muted-text">
            {past ? 'This workout only.' : 'Today only.'} Your template doesn’t change.
          </p>
        </div>
        <SetsStepper
          sets={sets}
          min={min}
          onChange={setSets}
          hint={savedSets > 0 ? `${savedSets} ${savedSets === 1 ? 'set' : 'sets'} saved${today}, so at least ${savedSets}` : undefined}
        />
        <StartWithFields
          idPrefix="edit"
          type={settings.type}
          units={units}
          useValue={useValue}
          onUseValue={setUseValue}
          values={values}
          onValues={setValues}
          withReps
        />
        <PrimaryButton large onClick={() => void save()} disabled={!!problem || !start}>
          Save
        </PrimaryButton>
        {confirming ? (
          <div className="flex flex-col items-center gap-1 text-center">
            <p className="m-0 text-[15px]">
              Remove {exercise.name} and its {savedSets} saved {savedSets === 1 ? 'set' : 'sets'}?
            </p>
            <div className="flex gap-6">
              <button type="button" onClick={() => setConfirming(false)} className="min-h-11 px-2 text-[15px] font-semibold">
                Keep
              </button>
              <button type="button" onClick={() => void remove()} className="min-h-11 px-2 text-[15px] font-semibold text-danger underline">
                Remove
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => (saved.length > 0 ? setConfirming(true) : void remove())}
            className="flex min-h-11 items-center justify-center gap-1.5 text-[15px] font-semibold text-danger"
          >
            <Trash2 size={16} aria-hidden />
            Remove from this workout
          </button>
        )}
      </div>
    </BottomSheet>
  )
}
