import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Trash2 } from 'lucide-react'
import { findExerciseByName, lastSets, removeEntry, saveCardio } from '../../db/repo'
import { CARDIO_KINDS, TREADMILL_WORKOUTS, type CardioKind, type TreadmillWorkout, type WorkoutSet } from '../../db/schema'
import { cardioExerciseName, parseCardio, type CardioChoice } from '../../domain/cardio'
import { cardioLines, formatNumber, type DisplayUnits } from '../../domain/format'
import { fromDisplayDistance, toDisplayDistance } from '../../domain/units'
import { BottomSheet } from '../BottomSheet'
import { inputClass, PrimaryButton, Select } from '../Field'

interface Props {
  workoutId: string
  /** The cardio row being changed (its exercise); leave out to add a new row. */
  rowExerciseId?: string
  /** The row's current exercise name, to start from its type. */
  exerciseName?: string
  /** Today's saved cardio for the row, if any. */
  todaySet?: WorkoutSet
  units: DisplayUnits
  onClose: () => void
  /** A past workout: prefill from the time before it (R20). */
  before?: number
}

interface Typed {
  minutes?: string
  distance?: string
}

/** Cardio panel (R15): type, time and distance, prefilled from the last time of that type. */
export function CardioPanel({ workoutId, rowExerciseId, exerciseName, todaySet, units, onClose, before }: Props) {
  const start = exerciseName ? parseCardio(exerciseName) : { kind: 'Treadmill' as const, treadmillWorkout: 'Walk' as const }
  const [kind, setKind] = useState<CardioKind>(start.kind)
  const [tw, setTw] = useState<TreadmillWorkout>(start.treadmillWorkout ?? 'Walk')
  const [otherName, setOtherName] = useState(start.kind === 'Other' ? (start.name ?? '') : '')
  // What the user typed, kept per cardio type so switching back and forth keeps it.
  const [typed, setTyped] = useState<Record<string, Typed>>({})

  const choice: CardioChoice = { kind, treadmillWorkout: kind === 'Treadmill' ? tw : undefined, name: otherName }
  const name = cardioExerciseName(choice)
  const key = name.toLowerCase()

  const last = useLiveQuery(async () => {
    if (!name) return null
    const ex = await findExerciseByName(name)
    if (!ex) return null
    return (await lastSets(ex.id, { excludeWorkoutId: workoutId, before }))[0] ?? null
  }, [name, workoutId, before])

  // Today's numbers if this row is already saved as this type, else last time's.
  const sameAsToday = todaySet && exerciseName && exerciseName.toLowerCase() === key
  const base = sameAsToday ? todaySet : (last ?? undefined)
  const minutes = typed[key]?.minutes ?? (base?.seconds !== undefined ? String(Math.round(base.seconds / 60)) : '')
  const distance =
    typed[key]?.distance ??
    (base?.distance !== undefined ? formatNumber(Math.round(toDisplayDistance(base.distance, units.distance) * 100) / 100) : '')
  const type = (field: keyof Typed) => (v: string) =>
    setTyped((t) => ({ ...t, [key]: { ...t[key], [field]: v.replace(/[^0-9.]/g, '') } }))

  const minutesNum = Number.parseFloat(minutes)
  const distanceNum = Number.parseFloat(distance)
  const canSave = !!name && minutesNum > 0

  const save = async () => {
    if (!canSave) return
    await saveCardio(
      workoutId,
      {
        choice,
        seconds: Math.round(minutesNum * 60),
        distance: distanceNum >= 0 ? fromDisplayDistance(distanceNum, units.distance) : undefined,
      },
      rowExerciseId,
    )
    onClose()
  }

  const remove = async () => {
    if (rowExerciseId) await removeEntry(workoutId, rowExerciseId)
    onClose()
  }

  const lastText = last ? cardioLines(last, units).join(' · ') : 'none yet'

  return (
    <BottomSheet label="Cardio" title="Cardio" subtitle={`Last time: ${lastText}`} onClose={onClose}>
      <div className="flex flex-col gap-3.5">
        <Select id="cardio-type" label="Type" value={kind} onChange={(v) => setKind(v as CardioKind)}>
          {CARDIO_KINDS.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </Select>
        {kind === 'Treadmill' && (
          <Select id="cardio-tm" label="Treadmill workout" value={tw} onChange={(v) => setTw(v as TreadmillWorkout)}>
            {TREADMILL_WORKOUTS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        )}
        {kind === 'Other' && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="cardio-name" className="text-[13px] font-semibold text-muted-text">
              Name
            </label>
            <input
              id="cardio-name"
              type="text"
              value={otherName}
              placeholder="e.g. Rowing machine"
              onChange={(e) => setOtherName(e.target.value)}
              className={inputClass}
            />
          </div>
        )}
        <div className="flex gap-2.5">
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor="cardio-time" className="text-[13px] font-semibold text-muted-text">
              Time (min)
            </label>
            <input
              id="cardio-time"
              inputMode="numeric"
              value={minutes}
              onChange={(e) => type('minutes')(e.target.value)}
              className={`${inputClass} font-semibold`}
            />
          </div>
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor="cardio-distance" className="text-[13px] font-semibold text-muted-text">
              Distance ({units.distance})
            </label>
            <input
              id="cardio-distance"
              inputMode="decimal"
              value={distance}
              onChange={(e) => type('distance')(e.target.value)}
              className={`${inputClass} font-semibold`}
            />
          </div>
        </div>
        <PrimaryButton large onClick={() => void save()} disabled={!canSave}>
          Save cardio
        </PrimaryButton>
        <div className="flex justify-center gap-2">
          {rowExerciseId && (
            <button
              type="button"
              onClick={() => void remove()}
              className="flex min-h-11 items-center gap-1.5 rounded-pill border border-border bg-surface px-3.5 text-[15px] font-semibold"
            >
              <Trash2 size={16} aria-hidden />
              Remove
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-11 items-center rounded-pill border border-border bg-surface px-3.5 text-[15px] font-semibold"
          >
            Cancel
          </button>
        </div>
      </div>
    </BottomSheet>
  )
}
