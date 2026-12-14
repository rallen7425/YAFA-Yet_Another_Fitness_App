import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { Copy, Pencil, Plus, Trash2 } from 'lucide-react'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { Toast } from '../../components/Toast'
import { deleteTemplate, duplicateTemplate, listTemplates } from '../../db/repo'
import type { Template } from '../../db/schema'
import { templateSummary, usedLabel } from '../../domain/templates'
import { paths } from '../../routes'

const NOTE = 'This only changes the workout template. Workouts you have already recorded are not changed.'

const iconBtn = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-pill text-muted-text'

type Prompt = { kind: 'edit' | 'delete'; template: Template }

/** Workouts tab (R4 to R6): templates with Edit, Duplicate and Delete, and Create New Workout Template. */
export function WorkoutsList() {
  const navigate = useNavigate()
  const location = useLocation()
  const templates = useLiveQuery(listTemplates)
  const [prompt, setPrompt] = useState<Prompt | null>(null)
  const [toast, setToast] = useState<string>(() => (location.state as { toast?: string } | null)?.toast ?? '')

  const duplicate = async (t: Template) => {
    const copy = await duplicateTemplate(t.id)
    setToast(`Created “${copy.name}”. Edit it to make it your own.`)
  }

  const confirm = async () => {
    if (!prompt) return
    const { kind, template } = prompt
    setPrompt(null)
    if (kind === 'edit') {
      navigate(paths.templateEdit(template.id))
      return
    }
    await deleteTemplate(template.id)
    setToast(`“${template.name}” deleted. Past workouts are unchanged.`)
  }

  return (
    <div className="pb-20">
      <header className="flex flex-col pt-5 pb-3">
        <h1 className="m-0 font-display text-[28px] font-bold tracking-[-0.02em]">Workouts</h1>
        <span className="text-sm text-muted-text">Your workout templates</span>
      </header>

      {templates && templates.length === 0 && (
        <p className="text-[15px] text-muted-text">No workout templates yet. Create one below.</p>
      )}
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {(templates ?? []).map((t) => (
          <li key={t.id} className="flex items-center gap-1 rounded-card border border-border bg-surface py-3 pr-1.5 pl-4">
            <div className="flex min-w-0 flex-1 flex-col">
              <h2 className="m-0 truncate text-[17px] font-semibold">{t.name}</h2>
              <span className="truncate text-[13px] text-muted-text">{templateSummary(t.entries)}</span>
              <span className="text-[13px] text-muted-text">{usedLabel(t.lastUsedAt)}</span>
            </div>
            <button type="button" aria-label={`Edit ${t.name}`} onClick={() => setPrompt({ kind: 'edit', template: t })} className={iconBtn}>
              <Pencil size={18} aria-hidden />
            </button>
            <button type="button" aria-label={`Duplicate ${t.name}`} onClick={() => void duplicate(t)} className={iconBtn}>
              <Copy size={18} aria-hidden />
            </button>
            <button type="button" aria-label={`Delete ${t.name}`} onClick={() => setPrompt({ kind: 'delete', template: t })} className={iconBtn}>
              <Trash2 size={18} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted-text">
        Each workout template is a starting list for the Template dropdown. Blank workout is always available.
      </p>

      <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-10 bg-linear-to-b from-mist/0 via-mist via-35% to-mist px-4 pt-3 pb-3">
        <div className="mx-auto max-w-[448px]">
          <button
            type="button"
            onClick={() => navigate(paths.templateNew)}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-pill bg-primary text-base font-semibold text-white"
          >
            <Plus size={18} strokeWidth={2.5} aria-hidden />
            Create New Workout Template
          </button>
        </div>
      </div>

      {prompt && (
        <ConfirmDialog
          title={prompt.kind === 'delete' ? `Delete “${prompt.template.name}”?` : `Edit “${prompt.template.name}”`}
          body={`${prompt.kind === 'delete' ? 'The template will be removed from your list.' : 'Changes apply the next time you start this workout.'} ${NOTE}`}
          confirmLabel={prompt.kind === 'delete' ? 'Delete template' : 'Edit template'}
          danger={prompt.kind === 'delete'}
          onCancel={() => setPrompt(null)}
          onConfirm={() => void confirm()}
        />
      )}
      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </div>
  )
}
