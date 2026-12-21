import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronLeft, Info, Plus } from 'lucide-react'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { inputClass } from '../../components/Field'
import { AddExercisePanel } from '../../components/log/AddExercisePanel'
import { DragHandle, SortableGroup, SortableItem } from '../../components/Sortable'
import { addExercise, getSettings, getTemplate, listExercises, saveTemplateEdit, type TemplateEdit } from '../../db/repo'
import { DEFAULT_SETS } from '../../db/seed'
import type { Exercise, Section, Settings, Template, TemplateEntry } from '../../db/schema'
import { cardioExerciseName } from '../../domain/cardio'
import { groupBySection, insertEntry, moveEntry, removeEntryAt, reorderEntry } from '../../domain/entries'
import { startLabel, typeAbbrev } from '../../domain/templates'
import { paths } from '../../routes'
import { TemplateExercisePanel, type TemplateExerciseResult } from './TemplateExercisePanel'

type Panel = { kind: 'exercise'; index: number } | { kind: 'add' } | { kind: 'new-cardio' } | { kind: 'leave' }

const NEW_CARDIO: Exercise = { id: 'new-cardio', name: 'Treadmill - Walk', bodyPart: 'Full body', type: 'Cardio', updatedAt: 0 }

const head = 'text-[11px] font-bold uppercase tracking-[0.1em] leading-[14px] pb-[5px]'
const cols = { type: 'w-11 shrink-0', sets: 'w-8 shrink-0 text-center', start: 'w-[60px] shrink-0 text-right' }

/** Template editor (R7): name, Warm-up / Strength / Cardio table, drag to reorder, Add exercise, Save template. */
export function TemplateEditor() {
  const { id } = useParams()
  const template = useLiveQuery(async () => (id ? ((await getTemplate(id)) ?? null) : null), [id])
  const exercises = useLiveQuery(listExercises)
  const settings = useLiveQuery(getSettings)
  if (template === undefined || !exercises || !settings) return <p className="pt-6 text-muted-text">Opening template…</p>
  if (id && !template) return <p className="pt-6 text-muted-text">This workout template no longer exists.</p>
  return <Editor key={id ?? 'new'} template={template} exercises={exercises} settings={settings} />
}

function Editor({ template, exercises, settings }: { template: Template | null; exercises: Exercise[]; settings: Settings }) {
  const navigate = useNavigate()
  const initial: TemplateEdit = { name: template?.name ?? '', entries: template?.entries ?? [], exerciseEdits: {} }
  const [draft, setDraft] = useState<TemplateEdit>(initial)
  const [panel, setPanel] = useState<Panel | null>(null)
  const close = () => setPanel(null)
  const units = settings.units

  const byId = new Map(exercises.map((e) => [e.id, { ...e, ...draft.exerciseEdits[e.id] }]))
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial)
  const setEntries = (entries: TemplateEntry[]) => setDraft((d) => ({ ...d, entries }))
  const back = () => (dirty ? setPanel({ kind: 'leave' }) : navigate(paths.workouts))

  const save = async () => {
    const saved = await saveTemplateEdit(template?.id, draft)
    navigate(paths.workouts, { state: { toast: `Saved “${saved.name}”.` } })
  }

  /** Cardio rows: the chosen cardio decides the exercise, created if new. */
  const resolveCardio = async (r: TemplateExerciseResult): Promise<string | undefined> => {
    if (!r.cardio) return r.entry.exerciseId
    const name = cardioExerciseName(r.cardio)
    if (!name) return undefined
    return (await addExercise({ name, bodyPart: 'Full body', type: 'Cardio' })).id
  }

  const saveRow = async (index: number, r: TemplateExerciseResult) => {
    const exerciseId = await resolveCardio(r)
    if (!exerciseId) return
    setDraft((d) => {
      // Changing a cardio row to one already listed keeps a single row.
      const entries = d.entries
        .map((e, i) => (i === index ? { ...r.entry, exerciseId } : e))
        .filter((e, i) => i === index || e.exerciseId !== exerciseId)
      const exerciseEdits = r.exerciseEdit ? { ...d.exerciseEdits, [exerciseId]: r.exerciseEdit } : d.exerciseEdits
      return { ...d, entries, exerciseEdits }
    })
    close()
  }

  const addCardio = async (r: TemplateExerciseResult) => {
    const exerciseId = await resolveCardio(r)
    if (!exerciseId) return
    setDraft((d) =>
      d.entries.some((e) => e.exerciseId === exerciseId)
        ? d
        : { ...d, entries: insertEntry(d.entries, { ...r.entry, section: 'Cardio', exerciseId }) },
    )
    close()
  }

  const addPicked = (exerciseId: string, section: Section) =>
    setDraft((d) => ({
      ...d,
      entries: insertEntry(d.entries, { section, exerciseId, sets: DEFAULT_SETS[section] || 1, start: { kind: 'last' } }),
    }))

  const groups = groupBySection(draft.entries)
  let sheet = null
  if (panel?.kind === 'exercise') {
    const entry = draft.entries[panel.index]
    const ex = entry && byId.get(entry.exerciseId)
    const group = entry && groups.find((g) => g.section === entry.section)
    const pos = group?.items.findIndex((it) => it.index === panel.index) ?? -1
    if (entry && ex && group)
      sheet = (
        <TemplateExercisePanel
          key={panel.index}
          mode="edit"
          entry={entry}
          exercise={ex}
          exercises={byId.values()}
          units={units}
          canMoveUp={pos > 0}
          canMoveDown={pos < group.items.length - 1}
          onSave={(r) => void saveRow(panel.index, r)}
          onMove={(dir) => {
            setEntries(moveEntry(draft.entries, panel.index, dir))
            close()
          }}
          onRemove={() => {
            setEntries(removeEntryAt(draft.entries, panel.index))
            close()
          }}
          onClose={close}
        />
      )
  } else if (panel?.kind === 'new-cardio') {
    sheet = (
      <TemplateExercisePanel
        mode="new-cardio"
        entry={{ section: 'Cardio', exerciseId: NEW_CARDIO.id, sets: 1, start: { kind: 'last' } }}
        exercise={NEW_CARDIO}
        exercises={byId.values()}
        units={units}
        canMoveUp={false}
        canMoveDown={false}
        onSave={(r) => void addCardio(r)}
        onMove={() => {}}
        onRemove={close}
        onClose={close}
      />
    )
  } else if (panel?.kind === 'add') {
    sheet = (
      <AddExercisePanel
        target="template"
        existingIds={new Set(draft.entries.map((e) => e.exerciseId))}
        onPick={addPicked}
        exercises={[...byId.values()]}
        onClose={close}
        onCardio={() => setPanel({ kind: 'new-cardio' })}
      />
    )
  } else if (panel?.kind === 'leave') {
    sheet = (
      <ConfirmDialog
        title="Discard changes?"
        body="Your changes to this workout template are not saved."
        cancelLabel="Keep editing"
        confirmLabel="Discard"
        danger
        onCancel={close}
        onConfirm={() => navigate(paths.workouts)}
      />
    )
  }

  return (
    <div className="pb-28">
      <header className="-ml-2 flex items-center gap-1.5 pt-3.5 pb-1.5">
        <button
          type="button"
          aria-label="Back to workouts"
          onClick={back}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill"
        >
          <ChevronLeft size={24} aria-hidden />
        </button>
        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="m-0 font-display text-2xl font-bold tracking-[-0.02em]">
            {template ? 'Edit workout template' : 'New workout template'}
          </h1>
          <span className="truncate text-[13px] text-muted-text">{draft.name.trim() || 'Untitled'}</span>
        </div>
      </header>

      <div className="flex flex-col gap-3">
        <div role="note" className="flex items-start gap-2 rounded-2xl bg-primary-tint px-3 py-2.5 text-sm text-primary-hover">
          <Info size={18} aria-hidden className="mt-px shrink-0" />
          <span>Changes apply to this template only. Workouts you have already recorded are not changed.</span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="template-name" className="text-[13px] font-semibold text-muted-text">
            Name
          </label>
          <input
            id="template-name"
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
            className={`${inputClass} font-semibold`}
          />
        </div>

        <section aria-label="Template exercises" className="overflow-hidden rounded-2xl border border-border bg-surface">
          {groups.length === 0 && <p className="m-0 px-3 py-4 text-sm text-muted-text">No exercises yet.</p>}
          {groups.map((g, gi) => (
            <div key={g.section}>
              <div className={`flex min-h-7 items-end gap-1 bg-primary-tint pr-3 pl-9 ${gi ? 'border-t border-border' : ''}`}>
                <span className={`${head} min-w-0 flex-1 text-primary-hover`}>{g.section}</span>
                <span className={`${head} ${cols.type} text-muted-text`}>Type</span>
                <span className={`${head} ${cols.sets} text-muted-text`}>Sets</span>
                <span className={`${head} ${cols.start} text-muted-text`}>Start</span>
              </div>
              <SortableGroup
                ids={g.items.map((it) => it.entry.exerciseId)}
                onReorder={(from, to) => setDraft((d) => ({ ...d, entries: reorderEntry(d.entries, from, to) }))}
              >
                {g.items.map(({ entry, index }) => {
                  const ex = byId.get(entry.exerciseId)
                  if (!ex) return null
                  const isCardio = ex.type === 'Cardio'
                  return (
                    <SortableItem
                      key={entry.exerciseId}
                      id={entry.exerciseId}
                      className="flex items-center border-t border-border bg-surface pl-2"
                    >
                      {(handle) => (
                        <>
                          <DragHandle label={`Drag ${ex.name}`} handle={handle} />
                          <button
                            type="button"
                            onClick={() => setPanel({ kind: 'exercise', index })}
                            className="flex min-h-11 min-w-0 flex-1 items-center gap-1 pr-3 text-left text-[15px] text-ink"
                          >
                            <span className="min-w-0 flex-1 truncate font-semibold">{ex.name}</span>
                            <span className={`${cols.type} text-sm text-muted-text`}>{typeAbbrev(ex.type)}</span>
                            <span className={`${cols.sets} text-sm tabular-nums`}>{isCardio ? '' : entry.sets}</span>
                            <span className={`${cols.start} truncate text-sm tabular-nums`}>{startLabel(ex.type, entry.start, units)}</span>
                          </button>
                        </>
                      )}
                    </SortableItem>
                  )
                })}
              </SortableGroup>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setPanel({ kind: 'add' })}
            className="flex min-h-11 w-full items-center gap-1.5 border-t border-border bg-surface px-3 text-sm font-semibold text-primary"
          >
            <Plus size={16} strokeWidth={2.5} aria-hidden />
            Add exercise
          </button>
        </section>
        <p className="m-0 text-xs text-muted-text">
          Drag the handle to reorder. Tap an exercise to change its type, sets or starting values.
        </p>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 bg-linear-to-b from-mist/0 via-mist via-35% to-mist px-4 pt-3 pb-[calc(16px+env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-[448px]">
          <button
            type="button"
            onClick={() => void save()}
            disabled={!draft.name.trim()}
            className="flex min-h-[52px] w-full items-center justify-center rounded-pill bg-primary text-base font-semibold text-white disabled:opacity-40"
          >
            Save template
          </button>
        </div>
      </div>
      {sheet}
    </div>
  )
}
