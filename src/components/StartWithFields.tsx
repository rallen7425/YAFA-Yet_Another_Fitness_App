import type { ReactNode } from 'react'
import type { ExerciseType } from '../db/schema'
import type { DisplayUnits } from '../domain/format'
import type { StartValues } from '../domain/startWith'
import { NumberField } from './Field'

const SET_LABEL: Record<ExerciseType, string> = {
  Weights: 'Set weight',
  Assisted: 'Set assist',
  Bodyweight: 'Set reps',
  Timed: 'Set time',
  Cardio: 'Set values',
}

const pill = (on: boolean) =>
  `min-h-11 flex-1 rounded-pill px-2 text-sm font-semibold ${
    on ? 'border-2 border-primary bg-primary-tint text-primary-hover' : 'border border-border bg-surface text-ink'
  }`

/** Start with: Same as last time, or a set value for the type. Shared by the template panel (R7) and Edit exercise (v2 R30). */
export function StartWithFields({
  idPrefix,
  type,
  units,
  useValue,
  onUseValue,
  values,
  onValues,
  withReps,
  hint,
}: {
  idPrefix: string
  type: ExerciseType
  units: DisplayUnits
  useValue: boolean
  onUseValue: (on: boolean) => void
  values: StartValues
  onValues: (v: StartValues) => void
  /** Reps beside the weight: in a workout, not in a template (v2 plan D1). */
  withReps?: boolean
  hint?: ReactNode
}) {
  const field = (key: keyof StartValues, label: string, unit?: string, decimal?: boolean) => (
    <NumberField
      id={`${idPrefix}-${key}`}
      label={label}
      unit={unit}
      decimal={decimal}
      value={values[key]}
      onChange={(v) => onValues({ ...values, [key]: v })}
    />
  )
  const weighted = type === 'Weights' || type === 'Assisted'
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[15px] font-semibold">Start with</span>
      <div role="radiogroup" aria-label="Start with" className="flex gap-2">
        <button type="button" role="radio" aria-checked={!useValue} onClick={() => onUseValue(false)} className={pill(!useValue)}>
          Same as last time
        </button>
        <button type="button" role="radio" aria-checked={useValue} onClick={() => onUseValue(true)} className={pill(useValue)}>
          {SET_LABEL[type]}
        </button>
      </div>
      {useValue && (
        <div className="flex gap-2.5">
          {weighted && field('weight', type === 'Assisted' ? 'Assist' : 'Weight', units.weight, true)}
          {(type === 'Bodyweight' || (weighted && withReps)) && field('reps', 'Reps')}
          {type === 'Timed' && field('seconds', 'Seconds')}
          {type === 'Cardio' && field('minutes', 'Time', 'min')}
          {type === 'Cardio' && field('distance', 'Distance', units.distance, true)}
        </div>
      )}
      {hint}
    </div>
  )
}
