import { useEffect, useState } from 'react'
import { Check, Pencil, Play, Plus, SlidersHorizontal, Square, Trash2 } from 'lucide-react'
import { beginWorkout, deleteSet, saveSet, setEntryDone, setEntryNote } from '../../db/repo'
import type { Exercise, Side, SetValues, WorkoutEntry, WorkoutSet } from '../../db/schema'
import { atZero, heldSeconds, remainingSeconds, ringShare, runningShare, type Countdown } from '../../domain/countdown'
import { formatDuration, formatNumber, formatSet, formatSetLine, type DisplayUnits } from '../../domain/format'
import {
  bySetOrder,
  doneSetCount,
  groupSets,
  nextSide,
  panelRowCount,
  prefill,
  SIDE_NAME,
  SIDES,
  sideOf,
  valuesOf,
  wholeOf,
} from '../../domain/sets'
import { fromDisplayWeight, toDisplayWeight } from '../../domain/units'
import { useCountdownBeeps } from '../../hooks/useBeep'
import { useWakeLock } from '../../hooks/useWakeLock'
import { BottomSheet } from '../BottomSheet'
import { CountdownRing } from '../CountdownRing'
import { PrimaryButton } from '../Field'
import { ExerciseSettingsPanel } from './ExerciseSettingsPanel'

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

/** One row of the panel's table: a whole set, or one side of a one-side set (E1). */
interface Row {
  setNo: number
  side?: Side
  saved?: WorkoutSet
  lastText: string
}

/** The set and side Save set N writes to. */
interface Target {
  setNo: number
  side?: Side
  /** Overwrites this saved set (edit). */
  id?: string
}

const sameRow = (a: Target | null, b: Row) => !!a && a.setNo === b.setNo && a.side === b.side

/** The list after deleting one set, renumbered as the database does (repo.deleteSet). */
function withoutSet(sets: readonly WorkoutSet[], target: WorkoutSet): WorkoutSet[] {
  const rest = sets.filter((s) => s.id !== target.id)
  if (rest.some((s) => s.setNo === target.setNo)) return rest
  return rest.map((s) => (s.setNo > target.setNo ? { ...s, setNo: s.setNo - 1 } : s))
}

function SideTag({ side, saved }: { side: Side; saved: boolean }) {
  return (
    <span
      aria-hidden
      className={`ml-1.5 rounded-md px-1.5 text-[11px] leading-[18px] font-bold ${
        saved ? 'bg-primary-tint text-primary-hover' : 'bg-mist text-muted-label'
      }`}
    >
      {side}
    </span>
  )
}

/** The time now; read in handlers and ticks only, never during render. */
const clock = () => Date.now()

const roundBtn =
  'flex h-14 w-14 shrink-0 items-center justify-center rounded-pill border border-border bg-surface text-[28px] text-ink'

/**
 * The countdown ring between − and + (R12, E2). Ready: the planned time and the set.
 * Running: the time left, "of 0:45", no − or +. Stopped: the time held, − and + to
 * adjust, and Restart.
 */
function TimedRing({
  countdown,
  seconds,
  remaining,
  share,
  caption,
  onBump,
  onRestart,
}: {
  countdown: Countdown
  seconds: number
  remaining: number | null
  share: number
  caption: string
  onBump: (dir: 1 | -1) => void
  onRestart: () => void
}) {
  const running = countdown.phase === 'running'
  const big = running ? formatDuration(remaining ?? 0) : formatDuration(seconds)
  const small = running ? `of ${formatDuration(countdown.planned)}` : countdown.phase === 'stopped' ? 'held' : caption
  const label = running ? `${big} left of ${formatDuration(countdown.planned)}` : `${big}, ${small}`
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex w-full items-center justify-between">
        {running ? (
          <span className="w-14" />
        ) : (
          <button type="button" aria-label="Less time" onClick={() => onBump(-1)} className={roundBtn}>
            −
          </button>
        )}
        <CountdownRing share={share} label={label}>
          <span data-testid="countdown-time" className="font-display text-[52px] leading-none font-extrabold tabular-nums">
            {big}
          </span>
          <span className="mt-1.5 text-[13px] text-muted-text">{small}</span>
        </CountdownRing>
        {running ? (
          <span className="w-14" />
        ) : (
          <button type="button" aria-label="More time" onClick={() => onBump(1)} className={roundBtn}>
            +
          </button>
        )}
      </div>
      {countdown.phase === 'stopped' && (
        <button type="button" onClick={onRestart} className="min-h-11 px-3 text-[15px] font-semibold text-primary">
          Restart
        </button>
      )}
    </div>
  )
}

/**
 * Set panel (R12): Set | Last | Today with unsaved rows as grey placeholders,
 * the exercise note, steppers prefilled from last time, Save set N and Done.
 * A one-side exercise (E1) has a row per side and saves right, then left.
 */
export function SetPanel({ workoutId, entry, exercise, saved, last, units, onAddSet, onClose, dateLabel }: Props) {
  const type = exercise.type
  const oneSide = !!exercise.oneSide
  const [editing, setEditing] = useState<Target | null>(null)
  const [note, setNote] = useState(entry.note ?? '')
  const [settingsOpen, setSettingsOpen] = useState(false)

  const lastGroups = groupSets(last)

  /** The next set (and side) to save after `list`. */
  const nextTarget = (list: readonly WorkoutSet[]): Target =>
    oneSide ? nextSide(list) : { setNo: groupSets(list).length + 1 }

  /** The numbers to start a target with: the same set (and side) last time, as before (R12). */
  const prefillFor = (t: Target, list: readonly WorkoutSet[]): SetValues => {
    if (!t.side) {
      const whole = (sets: readonly WorkoutSet[]) => groupSets(sets).flatMap((g) => wholeOf(g) ?? [])
      return prefill(t.setNo - 1, whole(list), whole(last), entry.start)
    }
    const side = t.side
    const before = groupSets(list)
      .filter((g) => g.setNo < t.setNo)
      .flatMap((g) => sideOf(g, side) ?? [])
    return prefill(t.setNo - 1, before, lastGroups.map((g) => sideOf(g, side)), entry.start)
  }

  const [draft, setDraft] = useState<Draft>(() => toDraft(prefillFor(nextTarget(saved), saved), units))

  // E2: the countdown for a Timed exercise. Only the start time is kept; the
  // time left is worked out from it on each tick, so sleep does not skew it.
  const timed = type === 'Timed'
  const [countdown, setCountdown] = useState<Countdown>({ phase: 'ready' })
  const [now, setNow] = useState(clock)
  const running = countdown.phase === 'running'
  useEffect(() => {
    if (countdown.phase !== 'running') return
    const { planned, startedAt } = countdown
    const tick = () => {
      const t = clock()
      setNow(t)
      // At zero (also on coming back after zero) it stops at the full time and waits for Save.
      if (atZero(planned, startedAt, t)) {
        setCountdown({ phase: 'stopped', planned })
        setDraft((d) => ({ ...d, seconds: String(planned) }))
      }
    }
    const id = setInterval(tick, 200)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [countdown])
  const reachedZero = countdown.phase === 'running' && atZero(countdown.planned, countdown.startedAt, now)
  const remaining = countdown.phase === 'running' ? remainingSeconds(countdown.planned, countdown.startedAt, now) : null
  const { unlock } = useCountdownBeeps(remaining)
  useWakeLock(running && !reachedZero)

  const target = editing ?? nextTarget(saved)
  const doneCount = doneSetCount(saved, oneSide)
  const rowCount = Math.max(
    panelRowCount(entry.sets, lastGroups.length, doneCount),
    target.setNo,
    ...saved.map((s) => s.setNo),
  )
  const savedGroups = groupSets(saved)
  const rows: Row[] = Array.from({ length: rowCount }, (_, k): Row[] => {
    const setNo = k + 1
    const g = savedGroups.find((x) => x.setNo === setNo)
    const lg = lastGroups[k]
    // A set saved with no side stays one whole row, also after One side at a time is switched on.
    if (g?.both || (!oneSide && !g)) return [{ setNo, saved: g?.both, lastText: lg ? formatSetLine(type, lg, units) : '' }]
    // Switched off after saving sides: those rows stay as saved, with nothing left to fill in.
    return SIDES.filter((side) => oneSide || g?.[side]).map((side) => {
      const prev = sideOf(lg, side)
      return { setNo, side, saved: g?.[side], lastText: prev ? formatSet(type, prev, units) : '' }
    })
  }).flat()

  const values = toValues(type, draft, units)
  const load = (t: Target, list: readonly WorkoutSet[]) => setDraft(toDraft(prefillFor(t, list), units))

  const save = async () => {
    if (!values) return
    const t = target
    const set = await saveSet({ id: t.id, workoutId, exerciseId: exercise.id, setNo: t.setNo, side: t.side, ...values })
    const next = [...saved.filter((s) => s.id !== set.id), set].sort(bySetOrder)
    setEditing(null)
    setCountdown({ phase: 'ready' })
    const after = nextTarget(next)
    // After Save set N · Right, Left starts with the numbers just saved (E1).
    if (!(t.side === 'R' && !t.id && after.setNo === t.setNo && after.side === 'L')) load(after, next)
  }

  const edit = (row: Row) => {
    if (!row.saved) return
    setEditing({ setNo: row.setNo, side: row.side, id: row.saved.id })
    setDraft(toDraft(valuesOf(row.saved), units))
    // Fixing a saved time needs no new run: it opens held, ready to adjust and save.
    if (timed) setCountdown({ phase: 'stopped', planned: row.saved.seconds ?? 0 })
  }

  const remove = async (row: Row) => {
    if (!row.saved) return
    await deleteSet(row.saved.id)
    const next = withoutSet(saved, row.saved)
    setEditing(null)
    setCountdown({ phase: 'ready' })
    load(nextTarget(next), next)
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
  const rowName = (r: Row) => `set ${r.setNo}${r.side ? ` ${SIDE_NAME[r.side].toLowerCase()}` : ''}`
  const sideLabel = target.side ? ` · ${SIDE_NAME[target.side]}` : ''
  const saveLabel = `Save set ${target.setNo}${sideLabel}`

  const seconds = num(draft.seconds) ?? 0
  const start = () => {
    if (seconds <= 0) return
    unlock() // Safari plays sound only from a tap.
    void beginWorkout(workoutId) // Start starts the workout, as saving a set does (R10).
    const at = clock()
    setNow(at)
    setCountdown({ phase: 'running', startedAt: at, planned: Math.round(seconds) })
  }
  const stop = () => {
    if (countdown.phase !== 'running') return
    const at = clock()
    const held = heldSeconds(countdown.planned, countdown.startedAt, at)
    setCountdown({ phase: 'stopped', planned: countdown.planned })
    setDraft((d) => ({ ...d, seconds: String(held) }))
  }
  const restart = () => {
    if (countdown.phase !== 'stopped') return
    const at = clock()
    setNow(at)
    unlock()
    setDraft((d) => ({ ...d, seconds: String(countdown.planned) }))
    setCountdown({ phase: 'running', startedAt: at, planned: countdown.planned })
  }
  const bumpSeconds = (dir: 1 | -1) => setDraft((d) => ({ ...d, seconds: String(Math.max(0, (num(d.seconds) ?? 0) + dir * 5)) }))

  if (settingsOpen)
    return (
      <ExerciseSettingsPanel
        workoutId={workoutId}
        exercise={exercise}
        typeLocked={saved.length > 0}
        onClose={() => setSettingsOpen(false)}
      />
    )

  return (
    <BottomSheet
      label="Sets"
      title={exercise.name}
      subtitle={
        running
          ? 'Beeps for the last 3 seconds'
          : oneSide
            ? 'One side at a time · edit or delete any saved set'
            : 'Edit or delete any saved set'
      }
      onClose={onClose}
      action={
        <button
          type="button"
          aria-label="Exercise settings"
          onClick={() => setSettingsOpen(true)}
          disabled={running}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border border-border bg-surface disabled:opacity-40"
        >
          <SlidersHorizontal size={18} aria-hidden />
        </button>
      }
    >
      <div className="flex flex-col gap-3.5">
        <div className="overflow-hidden rounded-[14px] border border-border">
          <div className="flex bg-mist px-3 py-1.5 text-xs font-bold text-muted-text">
            <span className="w-[52px]">Set</span>
            <span className="flex-1">Last</span>
            <span className="flex-1 text-primary-hover">{dateLabel ?? 'Today'}</span>
            <span className="w-[88px]" />
          </div>
          {rows.map((r) => {
            const isSaved = !!r.saved
            // Unsaved rows are placeholders (R12): number and Last in light grey, Today empty.
            // The numbers to save show only in the steppers.
            return (
              <div
                key={`${r.setNo}${r.side ?? ''}`}
                data-testid={`set-row-${r.setNo}${r.side ?? ''}`}
                data-placeholder={isSaved ? undefined : ''}
                className={`flex min-h-11 items-center border-t border-border px-3 text-[15px] tabular-nums ${
                  sameRow(editing, r) ? 'bg-primary-tint' : ''
                } ${isSaved ? '' : 'text-muted-label'}`}
              >
                <span className="flex w-[52px] items-center font-bold">
                  {r.setNo}
                  {r.side && <SideTag side={r.side} saved={isSaved} />}
                  {r.side && <span className="sr-only">{SIDE_NAME[r.side]}</span>}
                </span>
                <span className={`flex-1 whitespace-nowrap ${isSaved ? 'text-muted-text' : ''}`}>{r.lastText}</span>
                <span className="flex-1 font-bold whitespace-nowrap">{r.saved ? formatSet(type, r.saved, units) : ''}</span>
                <span className="flex w-[88px] justify-end">
                  {isSaved && (
                    <>
                      <button
                        type="button"
                        aria-label={`Edit ${rowName(r)}`}
                        onClick={() => edit(r)}
                        className="flex h-11 w-11 items-center justify-center rounded-pill text-muted-text"
                      >
                        <Pencil size={18} aria-hidden />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${rowName(r)}`}
                        onClick={() => void remove(r)}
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
          <div className="flex items-center border-t border-border bg-surface">
            <button
              type="button"
              onClick={() => onAddSet(rowCount + 1)}
              className="flex min-h-11 flex-1 items-center gap-1.5 px-3 text-[15px] font-semibold text-primary"
            >
              <Plus size={16} strokeWidth={2.5} aria-hidden />
              Add set
            </button>
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-muted-text">Note</span>
          <input
            value={note}
            onChange={(e) => changeNote(e.target.value)}
            placeholder="Add a note for this exercise today"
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
        {timed && (
          <TimedRing
            countdown={countdown}
            seconds={seconds}
            remaining={remaining}
            share={
              countdown.phase === 'running'
                ? runningShare(countdown.planned, countdown.startedAt, now)
                : countdown.phase === 'stopped'
                  ? ringShare(seconds, countdown.planned)
                  : 0
            }
            caption={`Set ${target.setNo}${sideLabel}`}
            onBump={bumpSeconds}
            onRestart={restart}
          />
        )}
        {type !== 'Timed' && (
          <Stepper label="reps" inputLabel="Reps" unit="reps" value={draft.reps} step={1} onChange={set('reps')} />
        )}

        <div className="grid grid-cols-2 gap-2.5">
          {timed && countdown.phase === 'ready' ? (
            <PrimaryButton large onClick={start} disabled={seconds <= 0}>
              <Play size={16} fill="currentColor" aria-hidden />
              Start{sideLabel}
            </PrimaryButton>
          ) : timed && countdown.phase === 'running' ? (
            <button
              type="button"
              onClick={stop}
              className="flex min-h-14 items-center justify-center gap-2 rounded-pill bg-ink text-[17px] font-semibold text-white"
            >
              <Square size={14} fill="currentColor" aria-hidden />
              Stop
            </button>
          ) : (
            <PrimaryButton large onClick={() => void save()} disabled={!values}>
              {saveLabel}
            </PrimaryButton>
          )}
          <button
            type="button"
            onClick={() => void done()}
            disabled={running}
            className="flex min-h-14 items-center justify-center gap-2 rounded-pill border border-border bg-surface text-[17px] font-semibold text-ink disabled:opacity-40"
          >
            <Check size={18} strokeWidth={2.5} aria-hidden />
            Done
          </button>
        </div>
      </div>
    </BottomSheet>
  )
}
