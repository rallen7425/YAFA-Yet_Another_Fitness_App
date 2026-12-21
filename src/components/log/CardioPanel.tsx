import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Trash2 } from 'lucide-react'
import { findExerciseByName, lastSets, removeEntry, saveCardio } from '../../db/repo'
import { CARDIO_KINDS, TREADMILL_WORKOUTS, type CardioKind, type TreadmillWorkout, type WorkoutSet } from '../../db/schema'
import { cardioExerciseName, parseCardio, type CardioChoice } from '../../domain/cardio'
import { cardioLines, formatNumber, formatPace, type DisplayUnits, type TreadmillDetails } from '../../domain/format'
import {
  elevationUnit,
  fromDisplayDistance,
  fromDisplayElevation,
  speedUnit,
  toDisplayDistance,
  toDisplayElevation,
  type DistanceUnit,
} from '../../domain/units'
import { BottomSheet } from '../BottomSheet'
import { inputClass, NumberField, PrimaryButton, Select } from '../Field'

interface Props {
  workoutId: string
  /** The cardio row being changed (its exercise); leave out to add a new row. */
  rowExerciseId?: string
  /** The row's current exercise name, to start from its type. */
  exerciseName?: string
  /** Today's saved cardio for the row, if any. */
  todaySet?: WorkoutSet
  /** The row's note, if any. */
  note?: string
  units: DisplayUnits
  onClose: () => void
  /** A past workout: prefill from the time before it (R20). */
  before?: number
}

interface Typed {
  minutes?: string
  distance?: string
}

type DetailKey = keyof TreadmillDetails

/** A treadmill number between how it is stored (%, mph, ft) and how it is shown. */
const CONVERT: Record<DetailKey, { show: (n: number, u: DistanceUnit) => string; store: (n: number, u: DistanceUnit) => number }> = {
  inclineAvg: { show: formatNumber, store: (n) => n },
  inclineMax: { show: formatNumber, store: (n) => n },
  speedAvg: { show: (n, u) => formatNumber(toDisplayDistance(n, u)), store: fromDisplayDistance },
  speedMax: { show: (n, u) => formatNumber(toDisplayDistance(n, u)), store: fromDisplayDistance },
  elevationFt: { show: (n, u) => String(Math.round(toDisplayElevation(n, u))), store: fromDisplayElevation },
}

const MAX_TOO_LOW = 'Max is lower than average'

/**
 * Cardio panel (R15): type, time and distance, prefilled from the last time of
 * that type; pace worked out from them; and, for a treadmill, the numbers its
 * end screen shows. Those start empty: they are results, not plans.
 */
export function CardioPanel({ workoutId, rowExerciseId, exerciseName, todaySet, note: savedNote, units, onClose, before }: Props) {
  const start = exerciseName ? parseCardio(exerciseName) : { kind: 'Treadmill' as const, treadmillWorkout: 'Walk' as const }
  const [kind, setKind] = useState<CardioKind>(start.kind)
  const [tw, setTw] = useState<TreadmillWorkout>(start.treadmillWorkout ?? 'Walk')
  const [otherName, setOtherName] = useState(start.kind === 'Other' ? (start.name ?? '') : '')
  // What the user typed, kept per cardio type so switching back and forth keeps it.
  const [typed, setTyped] = useState<Record<string, Typed>>({})

  // Treadmill numbers typed here. They stay when the treadmill workout is corrected.
  const [details, setDetails] = useState<Partial<Record<DetailKey, string>>>({})
  const [note, setNote] = useState(savedNote ?? '')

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
    (base?.distance !== undefined ? String(Math.round(toDisplayDistance(base.distance, units.distance) * 100) / 100) : '')
  const type = (field: keyof Typed) => (v: string) =>
    setTyped((t) => ({ ...t, [key]: { ...t[key], [field]: v.replace(/[^0-9.]/g, '') } }))

  const minutesNum = Number.parseFloat(minutes)
  const distanceNum = Number.parseFloat(distance)

  const u = units.distance
  // Numbers not touched here are stored as they were, so rounding for display never changes them.
  const seconds = typed[key]?.minutes === undefined ? base?.seconds : minutesNum > 0 ? Math.round(minutesNum * 60) : undefined
  const miles =
    typed[key]?.distance === undefined ? base?.distance : distanceNum >= 0 ? fromDisplayDistance(distanceNum, u) : undefined
  const pace = formatPace({ seconds, distance: miles }, u)

  const detailText = (k: DetailKey) => {
    const saved = todaySet?.[k]
    return details[k] ?? (saved !== undefined ? CONVERT[k].show(saved, u) : '')
  }
  const detail = (k: DetailKey): number | undefined => {
    const text = details[k]
    if (text === undefined) return todaySet?.[k]
    const n = Number.parseFloat(text)
    return n >= 0 ? CONVERT[k].store(n, u) : undefined
  }
  const tooLow = (avg: DetailKey, max: DetailKey) =>
    Number.parseFloat(detailText(max)) < Number.parseFloat(detailText(avg)) ? MAX_TOO_LOW : undefined
  const treadmill = kind === 'Treadmill'
  const inclineError = treadmill ? tooLow('inclineAvg', 'inclineMax') : undefined
  const speedError = treadmill ? tooLow('speedAvg', 'speedMax') : undefined
  const field = (k: DetailKey, label: string, unit: string, error?: string) => (
    <NumberField
      id={`cardio-${k}`}
      label={label}
      unit={unit}
      decimal={k !== 'elevationFt'}
      value={detailText(k)}
      error={error}
      onChange={(v) => setDetails((d) => ({ ...d, [k]: v }))}
    />
  )

  const canSave = !!name && minutesNum > 0 && !inclineError && !speedError

  const save = async () => {
    if (!canSave) return
    await saveCardio(
      workoutId,
      {
        choice,
        seconds,
        distance: miles,
        details: {
          inclineAvg: detail('inclineAvg'),
          inclineMax: detail('inclineMax'),
          speedAvg: detail('speedAvg'),
          speedMax: detail('speedMax'),
          elevationFt: detail('elevationFt'),
        },
        note,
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
        <div className="flex gap-2.5">
          <Select id="cardio-type" label="Type" value={kind} onChange={(v) => setKind(v as CardioKind)}>
            {CARDIO_KINDS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </Select>
          {treadmill && (
            <Select id="cardio-tm" label="Treadmill workout" value={tw} onChange={(v) => setTw(v as TreadmillWorkout)}>
              {TREADMILL_WORKOUTS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          )}
        </div>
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
          <NumberField id="cardio-time" label="Time" unit="min" decimal value={minutes} onChange={type('minutes')} />
          <NumberField id="cardio-distance" label="Distance" unit={u} decimal value={distance} onChange={type('distance')} />
        </div>
        {pace && (
          <p className="m-0 flex items-center justify-between rounded-xl bg-mist px-3 py-2.5 text-sm text-muted-text">
            Pace, from time and distance
            <span className="font-bold text-ink tabular-nums">{pace}</span>
          </p>
        )}
        {treadmill && (
          <div role="group" aria-labelledby="cardio-details" className="flex flex-col gap-3 border-t border-border pt-3.5">
            <div className="flex items-baseline justify-between">
              <h3 id="cardio-details" className="m-0 text-[15px] font-semibold">
                From the treadmill
              </h3>
              <span className="text-[13px] text-muted-text">Optional</span>
            </div>
            <div className="flex gap-2.5">
              {field('inclineAvg', 'Incline avg', '%')}
              {field('inclineMax', 'Incline max', '%', inclineError)}
            </div>
            <div className="flex gap-2.5">
              {field('speedAvg', 'Speed avg', speedUnit(u))}
              {field('speedMax', 'Speed max', speedUnit(u), speedError)}
            </div>
            <div className="flex gap-2.5">
              {field('elevationFt', 'Elevation gain', elevationUnit(u))}
              <div className="flex-1" />
            </div>
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="cardio-note" className="text-[13px] font-semibold text-muted-text">
            Note
          </label>
          <textarea
            id="cardio-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className={`${inputClass} resize-none py-2.5`}
          />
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
