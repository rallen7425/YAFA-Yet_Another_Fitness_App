import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronLeft, CopyPlus, Pencil, Trash2 } from 'lucide-react'
import { BottomSheet } from '../../components/BottomSheet'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { NumberField, PrimaryButton } from '../../components/Field'
import { SaveTemplatePopup } from '../../components/SaveTemplatePopup'
import { Toast } from '../../components/Toast'
import { WorkoutNameField } from '../../components/WorkoutNameField'
import { AddExercisePanel } from '../../components/log/AddExercisePanel'
import { CardioPanel } from '../../components/log/CardioPanel'
import { EditExercisePanel } from '../../components/log/EditExercisePanel'
import { LogTable } from '../../components/log/LogTable'
import { SectionEditPanel } from '../../components/log/SectionEditPanel'
import { SetPanel } from '../../components/log/SetPanel'
import {
  addEntry,
  deleteWorkout,
  getSettings,
  getWorkout,
  lastSetsFor,
  listExercises,
  moveWorkoutEntry,
  removeEntry,
  reorderWorkoutEntry,
  setPlannedSets,
  setsForWorkout,
  updateWatch,
} from '../../db/repo'
import type { Section, WatchSummary, Workout, WorkoutSet } from '../../db/schema'
import { formatCount } from '../../domain/format'
import { workoutMinutes } from '../../domain/goals'
import { formatDayDate, formatShortDate, workoutTitle } from '../../domain/history'
import { entrySummary } from '../../domain/startWith'
import { paths } from '../../routes'

type Panel =
  | { kind: 'set'; index: number }
  // returnTo: opened from a section's pencil, so closing goes back to it.
  | { kind: 'cardio'; index?: number; returnTo?: Section }
  | { kind: 'add'; returnTo: Section }
  | { kind: 'section'; section: Section }
  // Edit exercise, over the section editor it was opened from (v2 R30).
  | { kind: 'edit'; exerciseId: string; section: Section }
  | { kind: 'watch' }

const opt = (s: string): number | undefined => (s === '' ? undefined : Number.parseInt(s, 10))
const text = (n: number | undefined) => (n === undefined ? '' : String(n))

/** Edit the Watch numbers of a saved workout, when one was mistyped. */
function WatchPanel({ workout, onClose }: { workout: Workout; onClose: () => void }) {
  const [minutes, setMinutes] = useState(text(workout.watch.minutes))
  const [cal, setCal] = useState(text(workout.watch.activeCal))
  const [hr, setHr] = useState(text(workout.watch.avgHr))
  const save = async () => {
    const watch: WatchSummary = { minutes: opt(minutes), activeCal: opt(cal), avgHr: opt(hr) }
    await updateWatch(workout.id, watch)
    onClose()
  }
  return (
    <BottomSheet label="Watch numbers" title="Watch numbers" subtitle="From your Apple Watch summary. Optional." onClose={onClose}>
      <div className="flex flex-col gap-3.5">
        <NumberField id="watch-time" label="Time" unit="min" value={minutes} placeholder={String(workoutMinutes({ ...workout, watch: {} }))} onChange={setMinutes} />
        <div className="flex gap-2.5">
          <NumberField id="watch-cal" label="Active Cal" unit="cal" value={cal} onChange={setCal} />
          <NumberField id="watch-hr" label="Avg heart rate" unit="bpm" value={hr} onChange={setHr} />
        </div>
        <PrimaryButton onClick={() => void save()}>Save</PrimaryButton>
      </div>
    </BottomSheet>
  )
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl border border-border bg-surface px-2 py-2.5">
      <span className="text-[11px] font-bold tracking-[0.08em] text-muted-text uppercase">{label}</span>
      <span className="font-display text-lg font-bold whitespace-nowrap">{value}</span>
    </span>
  )
}

/**
 * Past workout (R20): the log, read-only, with only the exercises logged that day,
 * Last as the session before it, and Edit, which shows every exercise and the section pencils.
 */
export function PastWorkout() {
  const { id = '' } = useParams()
  const workout = useLiveQuery(async () => (await getWorkout(id)) ?? null, [id])
  const sets = useLiveQuery(() => setsForWorkout(id), [id])
  const exerciseList = useLiveQuery(listExercises)
  const settings = useLiveQuery(getSettings)
  const [editing, setEditing] = useState(false)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [savingTemplate, setSavingTemplate] = useState(false)
  const [toast, setToast] = useState('')
  const navigate = useNavigate()
  const close = () => setPanel(null)

  const ids = workout?.entries.map((e) => e.exerciseId) ?? []
  const idsKey = ids.join(',')
  const startedAt = workout?.startedAt
  const last = useLiveQuery(
    () => (startedAt !== undefined ? lastSetsFor(ids, { excludeWorkoutId: id, before: startedAt }) : new Map<string, WorkoutSet[]>()),
    [id, idsKey, startedAt],
  )
  const exercises = useMemo(() => new Map((exerciseList ?? []).map((e) => [e.id, e])), [exerciseList])
  const today = useMemo(() => {
    const map = new Map<string, WorkoutSet[]>()
    for (const s of sets ?? []) map.set(s.exerciseId, [...(map.get(s.exerciseId) ?? []), s])
    return map
  }, [sets])

  // After Delete workout the record is gone; History is already on its way.
  if (workout === null && confirmDelete) return null
  if (workout === null || workout?.status === 'draft' || workout?.status === 'active') {
    return (
      <div className="pt-6">
        <p className="text-muted-text">This workout is not in History.</p>
        <Link to={paths.history} className="font-semibold text-primary">
          Back to History
        </Link>
      </div>
    )
  }
  if (!workout || !settings || !exerciseList) return <p className="pt-6 text-muted-text">Opening workout…</p>

  const units = settings.units
  const openRow = (index: number) => {
    const entry = workout.entries[index]
    const ex = entry && exercises.get(entry.exerciseId)
    if (ex) setPanel(ex.type === 'Cardio' ? { kind: 'cardio', index } : { kind: 'set', index })
  }

  let sheet = null
  if (panel?.kind === 'set') {
    const entry = workout.entries[panel.index]
    const ex = entry && exercises.get(entry.exerciseId)
    if (entry && ex)
      sheet = (
        <SetPanel
          // A new type starts the panel again, with the numbers that type uses.
          key={`${panel.index}-${ex.id}-${ex.type}`}
          workoutId={workout.id}
          entry={entry}
          exercise={ex}
          saved={today.get(ex.id) ?? []}
          last={last?.get(ex.id) ?? []}
          units={units}
          onAddSet={(n) => void setPlannedSets(workout.id, ex.id, n)}
          onClose={close}
          dateLabel={formatShortDate(workout.startedAt)}
        />
      )
  } else if (panel?.kind === 'cardio') {
    const back = panel.returnTo
    const entry = panel.index !== undefined ? workout.entries[panel.index] : undefined
    const ex = entry && exercises.get(entry.exerciseId)
    sheet = (
      <CardioPanel
        key={`${panel.index ?? 'new'}-${ex?.id ?? ''}`}
        workoutId={workout.id}
        rowExerciseId={ex?.id}
        exerciseName={ex?.name}
        todaySet={ex ? today.get(ex.id)?.[0] : undefined}
        note={entry?.note}
        units={units}
        before={workout.startedAt}
        onClose={back ? () => setPanel({ kind: 'section', section: back }) : close}
      />
    )
  } else if (panel?.kind === 'add') {
    const back = panel.returnTo
    sheet = (
      <AddExercisePanel
        target="workout"
        existingIds={new Set(workout.entries.map((e) => e.exerciseId))}
        onPick={(exId, section) => addEntry(workout.id, exId, section)}
        exercises={exerciseList}
        initialSection={back}
        onClose={() => setPanel({ kind: 'section', section: back })}
        onCardio={() => setPanel({ kind: 'cardio', returnTo: back })}
      />
    )
  } else if (panel?.kind === 'section') {
    // R20: the same section editor as a live workout (R13), for this workout only (R8).
    const items = workout.entries.flatMap((e) => {
      const ex = exercises.get(e.exerciseId)
      return e.section === panel.section && ex
        ? [{ exerciseId: ex.id, name: ex.name, settings: entrySummary(e, ex.type, units), savedCount: today.get(ex.id)?.length ?? 0 }]
        : []
    })
    sheet = (
      <SectionEditPanel
        section={panel.section}
        items={items}
        onMove={(exId, dir) => void moveWorkoutEntry(workout.id, exId, dir)}
        onReorder={(from, to) => void reorderWorkoutEntry(workout.id, from, to)}
        onRemove={(exId) => void removeEntry(workout.id, exId)}
        onEdit={(exerciseId) =>
          setPanel(
            exercises.get(exerciseId)?.type === 'Cardio'
              ? { kind: 'cardio', index: workout.entries.findIndex((e) => e.exerciseId === exerciseId), returnTo: panel.section }
              : { kind: 'edit', exerciseId, section: panel.section },
          )
        }
        onAdd={() =>
          setPanel(
            panel.section === 'Cardio'
              ? { kind: 'cardio', returnTo: 'Cardio' }
              : { kind: 'add', returnTo: panel.section },
          )
        }
        onClose={close}
      />
    )
  } else if (panel?.kind === 'edit') {
    const { exerciseId, section } = panel
    const entry = workout.entries.find((e) => e.exerciseId === exerciseId)
    const ex = exercises.get(exerciseId)
    if (entry && ex)
      sheet = (
        <EditExercisePanel
          key={exerciseId}
          workoutId={workout.id}
          entry={entry}
          exercise={ex}
          exercises={exerciseList}
          saved={today.get(ex.id) ?? []}
          units={units}
          past
          onClose={() => setPanel({ kind: 'section', section })}
        />
      )
  } else if (panel?.kind === 'watch') {
    sheet = <WatchPanel workout={workout} onClose={close} />
  }

  const w = workout.watch
  return (
    <div className="pb-6">
      <header className="-ml-2 flex items-center gap-1.5 pt-3.5 pb-2">
        <Link to={paths.history} aria-label="Back to History" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill">
          <ChevronLeft size={24} aria-hidden />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col">
          {editing ? (
            <>
              <h1 className="sr-only">Edit workout</h1>
              <WorkoutNameField workout={workout} />
            </>
          ) : (
            <h1 className="m-0 truncate font-display text-2xl font-bold tracking-[-0.02em]">{workoutTitle(workout)}</h1>
          )}
          <span className="text-[13px] text-muted-text">{formatDayDate(workout.startedAt)}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing((e) => !e)
            close()
          }}
          className={`min-h-11 shrink-0 rounded-pill px-4 text-[15px] font-semibold ${
            editing ? 'bg-primary text-white' : 'border border-border bg-surface text-ink'
          }`}
        >
          {editing ? 'Done' : 'Edit'}
        </button>
      </header>

      <div role="group" aria-label="Watch summary" className="flex gap-2">
        <Tile label="Time" value={`${workoutMinutes(workout)} min`} />
        <Tile label="Active Cal" value={w.activeCal !== undefined ? formatCount(w.activeCal) : '–'} />
        <Tile label="Avg HR" value={w.avgHr !== undefined ? `${w.avgHr} bpm` : '–'} />
      </div>
      {editing && (
        <button
          type="button"
          onClick={() => setPanel({ kind: 'watch' })}
          className="mt-1 flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary-hover"
        >
          <Pencil size={15} aria-hidden />
          Edit Watch numbers
        </button>
      )}

      <div className="h-2.5" />
      <LogTable
        entries={workout.entries}
        exercises={exercises}
        today={today}
        last={last ?? new Map()}
        units={units}
        dateLabel={formatShortDate(workout.startedAt)}
        onOpen={editing ? openRow : undefined}
        onEditSection={editing ? (section) => setPanel({ kind: 'section', section }) : undefined}
        loggedOnly={!editing}
      />
      <p className="mx-0 mt-2 text-xs text-muted-text">
        {editing
          ? 'Tap the name to change it. Tap an exercise to fix or add a set. Changes save as you go and never change the template.'
          : 'Last shows the time before this workout. Exercises you did not log are hidden; tap Edit to see them all.'}
      </p>
      <div className="mt-4 flex flex-col items-center gap-1">
        {!editing && workout.entries.length > 0 && (
          <button
            type="button"
            onClick={() => setSavingTemplate(true)}
            className="flex min-h-11 items-center gap-1.5 px-3 text-[15px] font-semibold text-primary-hover"
          >
            <CopyPlus size={16} aria-hidden />
            Save as workout template
          </button>
        )}
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="flex min-h-11 items-center gap-1.5 px-3 text-[15px] font-semibold text-danger"
        >
          <Trash2 size={16} aria-hidden />
          Delete workout
        </button>
      </div>
      {sheet}
      {savingTemplate && (
        <SaveTemplatePopup
          workoutId={workout.id}
          onClose={() => setSavingTemplate(false)}
          onSaved={(message) => {
            setSavingTemplate(false)
            setToast(message)
          }}
        />
      )}
      {toast && <Toast message={toast} onDone={() => setToast('')} />}
      {confirmDelete && (
        <ConfirmDialog
          title="Delete this workout?"
          subtitle={`${workoutTitle(workout)} · ${formatDayDate(workout.startedAt)}`}
          body="Its sets are removed and this can't be undone."
          confirmLabel="Delete workout"
          danger
          equal
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            void deleteWorkout(workout.id).then(() => navigate(paths.history, { replace: true }))
          }}
        />
      )}
    </div>
  )
}
