import { useState } from 'react'
import { Link } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { Pencil, X } from 'lucide-react'
import { getWorkout, listTemplates, saveWorkoutAsTemplate } from '../db/repo'
import type { Template, Workout } from '../db/schema'
import { formatDayDate, workoutTitle } from '../domain/history'
import { suggestedTemplateName, templateNameTaken } from '../domain/saveAsTemplate'
import { paths } from '../routes'
import { inputClass, PrimaryButton } from './Field'
import { Popup } from './Popup'

interface Props {
  workoutId: string
  onClose: () => void
  /** Saved: the message to show. */
  onSaved: (message: string) => void
}

/** Save changes as new workout template (v2 R31), from Finish workout and Past workout. */
export function SaveTemplatePopup({ workoutId, onClose, onSaved }: Props) {
  const workout = useLiveQuery(() => getWorkout(workoutId), [workoutId])
  const templates = useLiveQuery(listTemplates)
  if (!workout || !templates) return null
  return <Form workout={workout} templates={templates} onClose={onClose} onSaved={onSaved} />
}

function Form({ workout, templates, onClose, onSaved }: Omit<Props, 'workoutId'> & { workout: Workout; templates: Template[] }) {
  const original = templates.find((t) => t.id === workout.templateId)
  const names = templates.map((t) => t.name)
  const [name, setName] = useState(() => suggestedTemplateName(workout, original, names))
  const [saving, setSaving] = useState(false)
  const taken = !saving && templateNameTaken(name, names)
  const count = workout.entries.length

  const save = async () => {
    setSaving(true)
    try {
      const saved = await saveWorkoutAsTemplate(workout.id, name)
      onSaved(`Saved ${saved.name} to Workout templates.`)
    } catch {
      setSaving(false)
    }
  }

  return (
    <Popup
      title="Save changes as new workout template"
      subtitle={`From ${workoutTitle(workout)}, ${formatDayDate(workout.startedAt)}`}
      onClose={onClose}
      corner={
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border border-border"
        >
          <X size={18} aria-hidden />
        </button>
      }
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="new-template-name" className="text-[13px] font-semibold text-muted-text">
          Template name
        </label>
        <input
          id="new-template-name"
          value={name}
          enterKeyHint="done"
          autoComplete="off"
          aria-invalid={taken || undefined}
          aria-describedby={taken ? 'new-template-name-error' : undefined}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          className={`${inputClass} font-semibold ${taken ? 'border-danger' : ''}`}
        />
        {taken && (
          <span id="new-template-name-error" role="alert" className="text-[13px] text-danger">
            You already have a template with this name.
          </span>
        )}
      </div>
      <div className="rounded-[14px] border border-[#F2D08A] bg-[#FFF6E5] px-3.5 pt-3 pb-1 text-[15px]">
        <p className="m-0 pb-2">
          {original
            ? 'This creates a new workout template, the original template will remain unchanged.'
            : 'This creates a new workout template.'}
        </p>
        {original && (
          <Link
            to={paths.templateEdit(original.id)}
            className="flex min-h-11 items-center gap-2 font-semibold text-primary-hover underline"
          >
            <Pencil size={16} aria-hidden className="shrink-0" />
            Edit {original.name} instead
          </Link>
        )}
      </div>
      <p className="m-0 text-[13px] text-muted-text">
        Copies {count} {count === 1 ? 'exercise' : 'exercises'} in this order, with today’s sets and Start with. Notes aren’t
        copied.
      </p>
      <PrimaryButton onClick={() => void save()} disabled={!name.trim() || taken || saving}>
        Save template
      </PrimaryButton>
      <button type="button" onClick={onClose} className="-mt-1 min-h-11 self-center px-4 text-[15px] font-semibold text-primary">
        Cancel
      </button>
    </Popup>
  )
}
