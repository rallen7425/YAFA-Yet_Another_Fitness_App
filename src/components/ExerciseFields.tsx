import type { ReactNode } from 'react'
import { BODY_PARTS, EXERCISE_TYPES, type BodyPart, type ExerciseType } from '../db/schema'
import type { ExerciseSettings } from '../domain/exercise'
import { Select } from './Field'
import { SwitchRow } from './Switch'

const STRENGTH_TYPES = EXERCISE_TYPES.filter((t) => t !== 'Cardio')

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
