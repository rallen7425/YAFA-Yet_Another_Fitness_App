import { useState } from 'react'
import { saveWorkoutExercise } from '../../db/repo'
import type { Exercise } from '../../db/schema'
import { sameSettings, settingsOf } from '../../domain/exercise'
import { BottomSheet } from '../BottomSheet'
import { ExerciseFields } from '../ExerciseFields'
import { PrimaryButton } from '../Field'

/**
 * Exercise settings from the set panel (R12, item 10). Saves to the exercise only:
 * the template's sets and start values, and sets already saved, are not touched.
 */
export function ExerciseSettingsPanel({
  workoutId,
  exercise,
  typeLocked,
  onClose,
}: {
  workoutId: string
  exercise: Exercise
  /** Sets saved in this workout were recorded for the current type. */
  typeLocked: boolean
  onClose: () => void
}) {
  const [value, setValue] = useState(() => settingsOf(exercise))
  const save = async () => {
    if (!sameSettings(value, settingsOf(exercise))) await saveWorkoutExercise(workoutId, exercise.id, { ...value, name: exercise.name })
    onClose()
  }
  return (
    <BottomSheet label="Exercise settings" title={exercise.name} subtitle="Exercise settings" onClose={onClose}>
      <div className="flex flex-col gap-3.5">
        <ExerciseFields idPrefix="settings" value={value} onChange={setValue} typeLocked={typeLocked} />
        <p className="m-0 text-[13px] text-muted-text">
          Changes apply everywhere this exercise is used. Sets already saved keep their numbers.
        </p>
        <PrimaryButton large onClick={() => void save()}>
          Save
        </PrimaryButton>
      </div>
    </BottomSheet>
  )
}
