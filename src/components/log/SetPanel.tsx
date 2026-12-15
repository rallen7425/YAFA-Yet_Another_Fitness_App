import { useState } from 'react'
import { Check, Pencil, Plus, Trash2 } from 'lucide-react'
import { deleteSet, saveSet, setEntryDone, setEntryNote } from '../../db/repo'
import type { Exercise, SetValues, WorkoutEntry, WorkoutSet } from '../../db/schema'
import { formatNumber, formatSet, type DisplayUnits } from '../../domain/format'
import { panelRowCount, prefill } from '../../domain/sets'
import { fromDisplayWeight, toDisplayWeight } from '../../domain/units'
import { BottomSheet } from '../BottomSheet'
import { PrimaryButton } from '../Field'

interface Props {
  workoutId: string
  entry: WorkoutEntry
  exercise: Exercise
  saved: WorkoutSet[]
  last: WorkoutSet[]
  units: DisplayUnits
  onAddSet: (sets: number) => void
  onClose: () => void
  /** A past workout labels the column with its date (R20). */
  dateLabel?: string
}

/** What the steppers hold, as typed text in display units. */
interface Draft {
  weight: string
  reps: string
  seconds: string
}

const toDraft = (v: SetValues, units: DisplayUnits): Draft => ({
  weight: v.weight !== undefined ? formatNumber(toDisplayWeight(v.weight, units.weight)) : '',
  reps: v.reps !== undefined ? String(v.reps) : '',
  seconds: v.seconds !== undefined ? String(v.seconds) : '',
})

const num = (s: string): number | undefined => {
  const n = Number.parseFloat(s)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

/** Draft to stored values for this exercise type; undefined if something needed is missing. */
function toValues(type: Exercise['type'], d: Draft, units: DisplayUnits): SetValues | undefined {
  const weight = num(d.weight)
  const reps = num(d.reps)
  const seconds = num(d.seconds)
  switch (type) {
    case 'Weights':
    case 'Assisted':
      return weight !== undefined && reps ? { weight: fromDisplayWeight(weight, units.weight), reps: Math.round(reps) } : undefined
    case 'Bodyweight':
      return reps ? { reps: Math.round(reps) } : undefined
    case 'Timed':
      return seconds ? { seconds: Math.round(seconds) } : undefined
    default:
      return undefined
  }
}

function Stepper({
  label,
  inputLabel,
  unit,
  value,
  step,
  decimal,
  onChange,
}: {
  label: string
  inputLabel: string
  unit: string
  value: string
  step: number
  decimal?: boolean
  onChange: (v: string) => void
}) {
  const bump = (dir: 1 | -1) => {
    const n = num(value) ?? 0
    onChange(formatNumber(Math.max(0, n + dir * step)))
  }
  const btn =
    'flex h-14 w-14 shrink-0 items-center justify-center rounded-pill border border-border bg-surface text-[28px] text-ink'
  return (
    <div className="flex items-center gap-3">
      <button type="button" aria-label={`Less ${label}`} onClick={() => bump(-1)} className={btn}>
        −
      </button>
      <label className="flex flex-1 items-baseline justify-center gap-1.5">
        <input
          aria-label={inputLabel}
          inputMode={decimal ? 'decimal' : 'numeric'}
          value={value}
          placeholder="–"
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ''))}
          onFocus={(e) => e.target.select()}
          style={{ width: `${Math.max(value.length, 1) + 0.6}ch` }}
          className="min-w-[2ch] bg-transparent text-center font-display text-[40px] font-extrabold text-ink outline-none placeholder:text-border"
        />
        <span className="text-[15px] font-semibold text-muted-text">{unit}</span>
      </label>
      <button type="button" aria-label={`More ${label}`} onClick={() => bump(1)} className={btn}>
        +
      </button>
    </div>
  )
}

/**
 * Set panel (R12): Set | Last | Today with unsaved rows as grey placeholders,
 * the exercise note, steppers prefilled from last time, Save set N and Done.
 */
export function SetPanel({ workoutId, entry, exercise, saved, last, units, onAddSet, onClose, dateLabel }: Props) {
  const type = exercise.type
  const [editing, setEditing] = useState<number | null>(null)
  const [draft, setDraft] = useState<Draft>(() => toDraft(prefill(saved.length, saved, last, entry.start), units))
  const [note, setNote] = useState(entry.note ?? '')

  const current = editing ?? saved.length
  const rows = panelRowCount(entry.sets, last.length, saved.length)
  const values = toValues(type, draft, units)

  const load = (index: number, list: readonly SetValues[]) =>
    setDraft(toDraft(prefill(index, list, last, entry.start), units))

  const save = async () => {
    if (!values) return
    const existing = editing !== null ? saved[editing] : undefined
    const set = await saveSet({ id: existing?.id, workoutId, exerciseId: exercise.id, setNo: current + 1, ...values })
    const next = [...saved]
    next[current] = set
    setEditing(null)
    load(next.length, next)
  }

  const edit = (k: number) => {
    setEditing(k)
    load(k, saved)
  }

  const remove = async (k: number) => {
    const target = saved[k]
    if (!target) return
    await deleteSet(target.id)
    const next = saved.filter((_, i) => i !== k)
    setEditing(null)
    load(next.length, next)
  }

  const changeNote = (text: string) => {
    setNote(text)
    void setEntryNote(workoutId, exercise.id, text)
  }

  // Done closes without saving the numbers shown (Rick, 2026-12-15). With nothing saved it just closes.
  const done = async () => {
    if (saved.length > 0) await setEntryDone(workoutId, exercise.id, true)
    onClose()
  }

  const set = (key: keyof Draft) => (v: string) => setDraft((d) => ({ ...d, [key]: v }))
  const weightUnit = type === 'Assisted' ? `${units.weight} assist` : units.weight

  return (
    <BottomSheet label="Sets" title={exercise.name} subtitle="Edit or delete any saved set" onClose={onClose}>
      <div className="flex flex-col gap-3.5">
        <div className="overflow-hidden rounded-[14px] border border-border">
          <div className="flex bg-mist px-3 py-1.5 text-xs font-bold text-muted-text">
            <span className="w-[52px]">Set</span>
            <span className="flex-1">Last</span>
            <span className="flex-1 text-primary-hover">{dateLabel ?? 'Today'}</span>
            <span className="w-[88px]" />
          </div>
          {Array.from({ length: rows }, (_, k) => {
            const isSaved = k < saved.length
            const savedSet = saved[k]
            // Unsaved rows are placeholders (R12): number and Last in light grey, Today empty.
            // The numbers to save show only in the steppers.
            const prev = last[k]
            return (
              <div
                key={k}
                data-testid={`set-row-${k + 1}`}
                data-placeholder={isSaved ? undefined : ''}
                className={`flex min-h-11 items-center border-t border-border px-3 text-[15px] tabular-nums ${
                  editing === k ? 'bg-primary-tint' : ''
                } ${isSaved ? '' : 'text-muted-label'}`}
              >
                <span className="w-[52px] font-bold">{k + 1}</span>
                <span className={`flex-1 ${isSaved ? 'text-muted-text' : ''}`}>{prev ? formatSet(type, prev, units) : ''}</span>
                <span className="flex-1 font-bold">{isSaved && savedSet ? formatSet(type, savedSet, units) : ''}</span>
                <span className="flex w-[88px] justify-end">
                  {isSaved && (
                    <>
                      <button
                        type="button"
                        aria-label={`Edit set ${k + 1}`}
                        onClick={() => edit(k)}
                        className="flex h-11 w-11 items-center justify-center rounded-pill text-muted-text"
                      >
                        <Pencil size={18} aria-hidden />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete set ${k + 1}`}
                        onClick={() => void remove(k)}
                        className="flex h-11 w-11 items-center justify-center rounded-pill text-muted-text"
                      >
                        <Trash2 size={18} aria-hidden />
                      </button>
                    </>
                  )}
                </span>
              </div>
            )
          })}
          <button
            type="button"
            onClick={() => onAddSet(rows + 1)}
            className="flex min-h-11 w-full items-center gap-1.5 border-t border-border bg-surface px-3 text-[15px] font-semibold text-primary"
          >
            <Plus size={16} strokeWidth={2.5} aria-hidden />
            Add set
          </button>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-muted-text">Note</span>
          <input
            value={note}
            onChange={(e) => changeNote(e.target.value)}
            placeholder="Add a note for today"
            enterKeyHint="done"
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            className="min-h-11 rounded-input border border-border bg-surface px-3 text-base text-ink outline-none focus:border-primary"
          />
        </label>

        {(type === 'Weights' || type === 'Assisted') && (
          <Stepper
            label="weight"
            inputLabel={type === 'Assisted' ? `Assist weight (${units.weight})` : `Weight (${units.weight})`}
            unit={weightUnit}
            value={draft.weight}
            step={units.weight === 'kg' ? 2.5 : 5}
            decimal
            onChange={set('weight')}
          />
        )}
        {type === 'Timed' && (
          <Stepper label="time" inputLabel="Time (seconds)" unit="sec" value={draft.seconds} step={5} onChange={set('seconds')} />
        )}
        {type !== 'Timed' && (
          <Stepper label="reps" inputLabel="Reps" unit="reps" value={draft.reps} step={1} onChange={set('reps')} />
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <PrimaryButton large onClick={() => void save()} disabled={!values}>
            Save set {current + 1}
          </PrimaryButton>
          <button
            type="button"
            onClick={() => void done()}
            className="flex min-h-14 items-center justify-center gap-2 rounded-pill border border-border bg-surface text-[17px] font-semibold text-ink"
          >
            <Check size={18} strokeWidth={2.5} aria-hidden />
            Done
          </button>
        </div>
      </div>
    </BottomSheet>
  )
}
