import { useState } from 'react'
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react'
import { BottomSheet } from '../../components/BottomSheet'
import { inputClass, PrimaryButton, Select } from '../../components/Field'
import { SwitchRow } from '../../components/Switch'
import {
  BODY_PARTS,
  CARDIO_KINDS,
  EXERCISE_TYPES,
  TREADMILL_WORKOUTS,
  type BodyPart,
  type CardioKind,
  type Exercise,
  type ExerciseType,
  type SetValues,
  type StartWith,
  type TemplateEntry,
  type TreadmillWorkout,
} from '../../db/schema'
import { cardioExerciseName, parseCardio, type CardioChoice } from '../../domain/cardio'
import { formatNumber, type DisplayUnits } from '../../domain/format'
import { fromDisplayDistance, fromDisplayWeight, toDisplayDistance, toDisplayWeight } from '../../domain/units'

export interface TemplateExerciseResult {
  entry: TemplateEntry
  /** Changed type, body part or One side at a time, saved to the exercise with the template. */
  exerciseEdit?: Pick<Exercise, 'type' | 'bodyPart' | 'oneSide'>
  /** Cardio only: the chosen cardio, which decides the row's exercise. */
  cardio?: CardioChoice
}

interface Props {
  /** edit: a row already in the template. new-cardio: adding cardio from Add exercise. */
  mode: 'edit' | 'new-cardio'
  entry: TemplateEntry
  exercise: Exercise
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
const SET_LABEL: Record<ExerciseType, string> = {
  Weights: 'Set a weight',
  Assisted: 'Set assist',
  Bodyweight: 'Set reps',
  Timed: 'Set a time',
  Cardio: 'Set values',
}
const STRENGTH_TYPES = EXERCISE_TYPES.filter((t) => t !== 'Cardio')

interface Values {
  weight: string
  reps: string
  seconds: string
  minutes: string
  distance: string
}

const num = (s: string): number | undefined => {
  const n = Number.parseFloat(s)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

function toValues(start: StartWith, units: DisplayUnits): Values {
  const v: SetValues = start.kind === 'value' ? start : {}
  return {
    weight: v.weight !== undefined ? formatNumber(toDisplayWeight(v.weight, units.weight)) : '',
    reps: v.reps !== undefined ? String(v.reps) : '',
    seconds: v.seconds !== undefined ? String(v.seconds) : '',
    minutes: v.seconds !== undefined ? String(Math.round(v.seconds / 60)) : '',
    distance:
      v.distance !== undefined ? formatNumber(Math.round(toDisplayDistance(v.distance, units.distance) * 100) / 100) : '',
  }
}

/** The one start value suited to the type (R7), or undefined if it is missing. */
function toStart(type: ExerciseType, v: Values, units: DisplayUnits): StartWith | undefined {
  switch (type) {
    case 'Weights':
    case 'Assisted': {
      const w = num(v.weight)
      return w !== undefined ? { kind: 'value', weight: fromDisplayWeight(w, units.weight) } : undefined
    }
    case 'Bodyweight': {
      const r = num(v.reps)
      return r ? { kind: 'value', reps: Math.round(r) } : undefined
    }
    case 'Timed': {
      const s = num(v.seconds)
      return s ? { kind: 'value', seconds: Math.round(s) } : undefined
    }
    case 'Cardio': {
      const m = num(v.minutes)
      const d = num(v.distance)
      if (!m) return undefined
      return { kind: 'value', seconds: Math.round(m * 60), distance: d !== undefined ? fromDisplayDistance(d, units.distance) : undefined }
    }
  }
}

function TextField({ id, label, value, decimal, onChange }: {
  id: string
  label: string
  value: string
  decimal?: boolean
  onChange: (v: string) => void
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-muted-text">
        {label}
      </label>
      <input
        id={id}
        inputMode={decimal ? 'decimal' : 'numeric'}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ''))}
        className={`${inputClass} font-semibold`}
      />
    </div>
  )
}

/** Template exercise panel (R7): type, body part, sets, Start with, reorder fallback, remove. */
export function TemplateExercisePanel({
  mode,
  entry,
  exercise,
  units,
  canMoveUp,
  canMoveDown,
  onSave,
  onMove,
  onRemove,
  onClose,
}: Props) {
  const isCardio = exercise.type === 'Cardio'
  const [type, setType] = useState<ExerciseType>(exercise.type)
  const [bodyPart, setBodyPart] = useState<BodyPart>(exercise.bodyPart)
  const [oneSide, setOneSide] = useState(!!exercise.oneSide)
  const [sets, setSets] = useState(Math.max(1, entry.sets))
  const [useValue, setUseValue] = useState(entry.start.kind === 'value')
  const [values, setValues] = useState<Values>(() => toValues(entry.start, units))
  const startCardio = isCardio ? parseCardio(exercise.name) : undefined
  const [kind, setKind] = useState<CardioKind>(startCardio?.kind ?? 'Treadmill')
  const [tw, setTw] = useState<TreadmillWorkout>(startCardio?.treadmillWorkout ?? 'Walk')
  const [otherName, setOtherName] = useState(startCardio?.kind === 'Other' ? (startCardio.name ?? '') : '')

  const set = (key: keyof Values) => (v: string) => setValues((x) => ({ ...x, [key]: v }))
  const start: StartWith | undefined = useValue ? toStart(type, values, units) : { kind: 'last' }
  const cardio: CardioChoice | undefined = isCardio
    ? { kind, treadmillWorkout: kind === 'Treadmill' ? tw : undefined, name: otherName }
    : undefined
  const canSave = !!start && (!cardio || !!cardioExerciseName(cardio))
  const wUnit = units.weight

  const save = () => {
    if (!start) return
    const changed = type !== exercise.type || bodyPart !== exercise.bodyPart || oneSide !== !!exercise.oneSide
    onSave({
      entry: { ...entry, sets: isCardio ? entry.sets : sets, start },
      exerciseEdit: !isCardio && changed ? { type, bodyPart, oneSide } : undefined,
      cardio,
    })
  }

  const pill = (on: boolean) =>
    `min-h-11 flex-1 rounded-pill px-2 text-sm font-semibold border ${
      on ? 'border-ink bg-ink text-white' : 'border-border bg-surface text-ink'
    }`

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
            <div className="flex gap-2.5">
              <Select id="tpl-type" label="Type" value={type} onChange={(v) => setType(v as ExerciseType)}>
                {STRENGTH_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
              <Select id="tpl-bodypart" label="Body part" value={bodyPart} onChange={(v) => setBodyPart(v as BodyPart)}>
                {BODY_PARTS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </Select>
            </div>
            <span className="-mt-1.5 text-xs text-muted-text">
              Type and body part belong to the exercise, so they change everywhere it is used.
            </span>
            <SwitchRow label="One side at a time" on={oneSide} onChange={setOneSide} />
            <div className="flex items-center gap-3">
              <span className="flex-1 text-[15px] font-semibold">Sets</span>
              <button
                type="button"
                aria-label="Fewer sets"
                onClick={() => setSets((n) => Math.max(1, n - 1))}
                className="flex h-11 w-11 items-center justify-center rounded-pill border border-border text-xl"
              >
                −
              </button>
              <span aria-live="polite" className="w-8 text-center font-display text-2xl font-extrabold">
                {sets}
              </span>
              <button
                type="button"
                aria-label="More sets"
                onClick={() => setSets((n) => n + 1)}
                className="flex h-11 w-11 items-center justify-center rounded-pill border border-border text-xl"
              >
                +
              </button>
            </div>
          </>
        )}

        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-semibold text-muted-text">Start with</span>
          <div role="radiogroup" aria-label="Start with" className="flex gap-2">
            <button type="button" role="radio" aria-checked={!useValue} onClick={() => setUseValue(false)} className={pill(!useValue)}>
              Same as last time
            </button>
            <button type="button" role="radio" aria-checked={useValue} onClick={() => setUseValue(true)} className={pill(useValue)}>
              {SET_LABEL[type]}
            </button>
          </div>
          {useValue && (
            <div className="flex gap-2.5">
              {(type === 'Weights' || type === 'Assisted') && (
                <TextField
                  id="tpl-weight"
                  label={type === 'Assisted' ? `Assist (${wUnit})` : `Weight (${wUnit})`}
                  value={values.weight}
                  decimal
                  onChange={set('weight')}
                />
              )}
              {type === 'Bodyweight' && <TextField id="tpl-reps" label="Reps" value={values.reps} onChange={set('reps')} />}
              {type === 'Timed' && <TextField id="tpl-seconds" label="Seconds" value={values.seconds} onChange={set('seconds')} />}
              {type === 'Cardio' && (
                <>
                  <TextField id="tpl-minutes" label="Time (min)" value={values.minutes} onChange={set('minutes')} />
                  <TextField
                    id="tpl-distance"
                    label={`Distance (${units.distance})`}
                    value={values.distance}
                    decimal
                    onChange={set('distance')}
                  />
                </>
              )}
            </div>
          )}
          <span className="text-xs text-muted-text">
            Same as last time uses the most recent time you did this exercise, in any workout, even if it was skipped in
            this one.
          </span>
        </div>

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
