import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronLeft, Clock, List, Pencil } from 'lucide-react'
import {
  addEntry,
  beginWorkout,
  discardWorkout,
  finishWorkout,
  getSettings,
  getWorkout,
  lastSetsFor,
  listExercises,
  listTemplates,
  moveWorkoutEntry,
  openWorkout,
  removeEntry,
  reorderWorkoutEntry,
  setPlannedSets,
  setWorkoutName,
  setsForWorkout,
  switchTemplate,
} from '../../db/repo'
import type { Section, WatchSummary, WorkoutSet } from '../../db/schema'
import { ownName, workoutName, workoutTitle } from '../../domain/history'
import { formatElapsed } from '../../domain/timer'
import { workoutChanged } from '../../domain/saveAsTemplate'
import { entrySummary } from '../../domain/startWith'
import { paths } from '../../routes'
import { WorkoutNameField } from '../../components/WorkoutNameField'
import { AddExercisePanel } from '../../components/log/AddExercisePanel'
import { CardioPanel } from '../../components/log/CardioPanel'
import { FinishPopup } from '../../components/log/FinishPopup'
import { EditExercisePanel } from '../../components/log/EditExercisePanel'
import { LogTable } from '../../components/log/LogTable'
import { SectionEditPanel } from '../../components/log/SectionEditPanel'
import { SetPanel } from '../../components/log/SetPanel'

type Panel =
  | { kind: 'set'; index: number }
  // returnTo: opened from a section's pencil, so closing goes back to it.
  | { kind: 'cardio'; index?: number; returnTo?: Section }
  | { kind: 'add'; returnTo?: Section }
  | { kind: 'section'; section: Section }
  // Edit exercise, over the section editor it was opened from (v2 R30).
  | { kind: 'edit'; exerciseId: string; section: Section }
  | { kind: 'finish'; at: number }

const BLANK = ''

/** Elapsed time. Shows 00:00 and stays still until the workout is started. */
function Timer({ startedAt, running }: { startedAt: number; running: boolean }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [running])
  return (
    <span
      role="timer"
      aria-label="Elapsed time"
      className="inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-border bg-surface px-3 text-sm font-bold tabular-nums"
    >
      <Clock size={16} aria-hidden />
      {running ? formatElapsed(now - startedAt) : formatElapsed(0)}
    </span>
  )
}

/** Workout log (spec 3.3): Template dropdown, timer, Exercise | Last | Today table, Finish. */
export function WorkoutLog() {
  const navigate = useNavigate()
  const [workoutId, setWorkoutId] = useState<string>()
  const [panel, setPanel] = useState<Panel | null>(null)
  const [naming, setNaming] = useState(false)
  const close = () => setPanel(null)

  useEffect(() => {
    let live = true
    void openWorkout().then((w) => live && setWorkoutId(w.id))
    return () => {
      live = false
    }
  }, [])

  const workout = useLiveQuery(() => (workoutId ? getWorkout(workoutId) : undefined), [workoutId])
  const sets = useLiveQuery(() => (workoutId ? setsForWorkout(workoutId) : []), [workoutId])
  const exerciseList = useLiveQuery(listExercises)
  const templates = useLiveQuery(listTemplates)
  const settings = useLiveQuery(getSettings)

  const ids = workout?.entries.map((e) => e.exerciseId) ?? []
  const idsKey = ids.join(',')
  const last = useLiveQuery(
    () => (workoutId ? lastSetsFor(ids, { excludeWorkoutId: workoutId }) : new Map<string, WorkoutSet[]>()),
    [workoutId, idsKey],
  )

  const exercises = useMemo(() => new Map((exerciseList ?? []).map((e) => [e.id, e])), [exerciseList])
  const today = useMemo(() => {
    const map = new Map<string, WorkoutSet[]>()
    for (const s of sets ?? []) map.set(s.exerciseId, [...(map.get(s.exerciseId) ?? []), s])
    return map
  }, [sets])

  if (!workout || !settings || !templates || !exerciseList || workout.status === 'done') {
    return <p className="pt-6 text-muted-text">Opening workout…</p>
  }

  const units = settings.units
  const openRow = (index: number) => {
    const entry = workout.entries[index]
    const ex = entry && exercises.get(entry.exerciseId)
    if (!ex) return
    setPanel(ex.type === 'Cardio' ? { kind: 'cardio', index } : { kind: 'set', index })
  }

  const finish = async (watch: WatchSummary, name: string, asTemplate: boolean) => {
    await setWorkoutName(workout.id, name)
    await finishWorkout(workout.id, watch)
    navigate(paths.history, asTemplate ? { state: { saveAsTemplate: workout.id } } : undefined)
  }

  const date = new Date(workout.startedAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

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
        />
      )
  } else if (panel?.kind === 'cardio') {
    const back = panel.returnTo
    const closeCardio = back ? () => setPanel({ kind: 'section', section: back }) : close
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
        onClose={closeCardio}
      />
    )
  } else if (panel?.kind === 'add') {
    const back = panel.returnTo
    sheet = (
      <AddExercisePanel
        target="today"
        existingIds={new Set(workout.entries.map((e) => e.exerciseId))}
        onPick={(id, section) => addEntry(workout.id, id, section)}
        exercises={exerciseList}
        initialSection={back}
        onClose={back ? () => setPanel({ kind: 'section', section: back }) : close}
        onCardio={() => setPanel({ kind: 'cardio', returnTo: back })}
      />
    )
  } else if (panel?.kind === 'section') {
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
        onMove={(id, dir) => void moveWorkoutEntry(workout.id, id, dir)}
        onReorder={(from, to) => void reorderWorkoutEntry(workout.id, from, to)}
        onRemove={(id) => void removeEntry(workout.id, id)}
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
          onClose={() => setPanel({ kind: 'section', section })}
        />
      )
  } else if (panel?.kind === 'finish') {
    const template = templates.find((t) => t.id === workout.templateId)
    const offer =
      workout.entries.length === 0
        ? undefined
        : !workout.templateId
          ? ('blank' as const)
          : workoutChanged(workout, template)
            ? { from: template?.name ?? workout.templateName }
            : undefined
    sheet = (
      <FinishPopup
        name={workoutName(workout)}
        fallbackName={workoutTitle({ ...workout, name: undefined })}
        elapsedMinutes={Math.max(1, Math.round((panel.at - workout.startedAt) / 60000))}
        savedCount={sets?.length ?? 0}
        offer={offer}
        onSave={(watch, name, asTemplate) => void finish(watch, name, asTemplate)}
        onKeepGoing={close}
        onDiscard={() => void discardWorkout(workout.id).then(() => navigate(paths.home))}
      />
    )
  }

  return (
    <div className="pb-24">
      <header className="-ml-2 flex items-center gap-1.5 pt-3.5 pb-1.5">
        <Link to={paths.home} aria-label="Back to Home" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill">
          <ChevronLeft size={24} aria-hidden />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col">
          {naming ? (
            <>
              <h1 className="sr-only">Workout</h1>
              <WorkoutNameField workout={workout} autoFocus onDone={() => setNaming(false)} />
            </>
          ) : (
            // The whole title is the button. The template's name is in the dropdown, so only a typed name shows here (item 13).
            <div className="relative flex min-h-11 items-center gap-2">
              <h1 className="m-0 truncate font-display text-2xl font-bold tracking-[-0.02em]">{ownName(workout) ?? 'Workout'}</h1>
              <Pencil size={16} aria-hidden className="shrink-0 text-primary-hover" />
              <button type="button" aria-label="Change workout name" onClick={() => setNaming(true)} className="absolute inset-0" />
            </div>
          )}
          <span className="text-[13px] text-muted-text">{date}</span>
        </div>
        <Timer startedAt={workout.startedAt} running={workout.status === 'active'} />
      </header>

      <div className="flex items-end gap-2.5">
        <div className="relative flex-1">
          <label htmlFor="template" className="sr-only">
            Template
          </label>
          <select
            id="template"
            value={workout.templateId ?? BLANK}
            onChange={(e) => void switchTemplate(workout.id, e.target.value || undefined)}
            className="min-h-11 w-full appearance-none rounded-input border border-border bg-surface pr-10 pl-3 text-base font-semibold text-ink"
          >
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
            <option value={BLANK}>Blank workout</option>
          </select>
          <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="pointer-events-none absolute top-[13px] right-3.5">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
        <Link
          to={paths.workouts}
          aria-label="Workout templates"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-input border border-border bg-surface"
        >
          <List size={20} aria-hidden />
        </Link>
      </div>

      <div className="h-2.5" />
      <LogTable
        entries={workout.entries}
        exercises={exercises}
        today={today}
        last={last ?? new Map()}
        units={units}
        onOpen={openRow}
        onEditSection={(section) => setPanel({ kind: 'section', section })}
        onAdd={() => setPanel({ kind: 'add' })}
      />
      <p className="mx-0 mt-2 text-xs text-muted-text">
        Last is the most recent time you did each exercise, in any workout. A = assist weight. Tap a row to log.
      </p>

      <div className="fixed inset-x-0 bottom-0 z-10 bg-linear-to-b from-mist/0 via-mist via-35% to-mist px-4 pt-3 pb-[calc(16px+env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-[448px]">
          {workout.status === 'draft' ? (
            <button
              type="button"
              onClick={() => void beginWorkout(workout.id)}
              className="flex min-h-[52px] w-full items-center justify-center rounded-pill bg-primary text-base font-semibold text-white"
            >
              Start workout
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPanel({ kind: 'finish', at: Date.now() })}
              className="flex min-h-[52px] w-full items-center justify-center rounded-pill bg-primary text-base font-semibold text-white"
            >
              Finish workout
            </button>
          )}
        </div>
      </div>
      {sheet}
    </div>
  )
}
