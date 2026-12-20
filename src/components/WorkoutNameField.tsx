import { useState } from 'react'
import { setWorkoutName } from '../db/repo'
import type { Workout } from '../db/schema'
import { workoutName, workoutTitle } from '../domain/history'

/**
 * The title as a field, in the workout log and in Past workout Edit (R10, R20; items 11 and 13).
 * Saved as typed. Left empty, the title falls back (workoutTitle).
 */
export function WorkoutNameField({ workout, autoFocus, onDone }: {
  workout: Workout
  autoFocus?: boolean
  /** Enter, or a tap anywhere else. */
  onDone?: () => void
}) {
  const [name, setName] = useState(() => workoutName(workout))
  return (
    <input
      aria-label="Workout name"
      value={name}
      placeholder={workoutTitle({ ...workout, name: undefined })}
      enterKeyHint="done"
      autoComplete="off"
      autoFocus={autoFocus}
      onChange={(e) => {
        setName(e.target.value)
        void setWorkoutName(workout.id, e.target.value)
      }}
      onBlur={onDone}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      className="min-h-11 w-full min-w-0 rounded-input border border-primary bg-surface px-2.5 outline-none focus:ring-1 focus:ring-primary font-display text-[22px] font-bold tracking-[-0.02em] text-ink"
    />
  )
}
