import type { ReactNode } from 'react'
import { BODY_PARTS, EXERCISE_TYPES, type BodyPart, type ExerciseType } from '../db/schema'
import type { ExerciseSettings } from '../domain/exercise'
import { inputClass, Select } from './Field'
import { SwitchRow } from './Switch'

const STRENGTH_TYPES = EXERCISE_TYPES.filter((t) => t !== 'Cardio')

/** The exercise's name (v2 R1): the template exercise panel (R7) and Edit exercise (R30). */
export function ExerciseNameField({ id, value, onChange, error }: {
  id: string
  value: string
  onChange: (name: string) => void
  /** Why the name can't be saved. */
  error?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-muted-text">
        Name
      </label>
      <input
        id={id}
        value={value}
        enterKeyHint="done"
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        className={`${inputClass} font-semibold ${error ? 'border-danger' : ''}`}
      />
      {error && (
        <span id={`${id}-error`} role="alert" className="text-[13px] text-danger">
          {error}
        </span>
      )}
    </div>
  )
}

/** Type, Body part and One side at a time: the template exercise panel (R7) and Exercise settings (R12). */
export function ExerciseFields({
  idPrefix,
  value,
  onChange,
  typeLocked,
  hint,
}: {
  idPrefix: string
  value: ExerciseSettings
  onChange: (value: ExerciseSettings) => void
  typeLocked?: boolean
  /** Small print between the selects and the switch. */
  hint?: ReactNode
}) {
  return (
    <>
      <div className="flex gap-2.5">
        <Select
          id={`${idPrefix}-type`}
          label="Type"
          value={value.type}
          disabled={typeLocked}
          onChange={(v) => onChange({ ...value, type: v as ExerciseType })}
        >
          {STRENGTH_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
        <Select
          id={`${idPrefix}-bodypart`}
          label="Body part"
          value={value.bodyPart}
          onChange={(v) => onChange({ ...value, bodyPart: v as BodyPart })}
        >
          {BODY_PARTS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </Select>
      </div>
      {hint}
      <SwitchRow label="One side at a time" on={value.oneSide} onChange={(oneSide) => onChange({ ...value, oneSide })} />
    </>
  )
}
