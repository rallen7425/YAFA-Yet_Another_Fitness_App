import { useEffect, useId, type ReactNode } from 'react'

interface Props {
  title: ReactNode
  body: ReactNode
  confirmLabel: string
  cancelLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** A prompt that needs an answer (Edit and Delete template, R5; unsaved changes). */
export function ConfirmDialog({ title, body, confirmLabel, cancelLabel = 'Cancel', danger, onConfirm, onCancel }: Props) {
  const titleId = useId()
  const bodyId = useId()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onCancel])
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-ink/40" onClick={onCancel} />
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        className="absolute inset-x-4 top-[30dvh] mx-auto flex max-w-[440px] flex-col gap-3 rounded-[24px] bg-surface p-5 shadow-[0_12px_32px_rgba(0,0,0,0.18)]"
      >
        <h2 id={titleId} className="m-0 font-display text-xl font-bold">
          {title}
        </h2>
        <p id={bodyId} className="m-0 text-[15px] text-muted-text">
          {body}
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-11 rounded-pill border border-border bg-surface px-4 text-[15px] font-semibold"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-11 rounded-pill px-4 text-[15px] font-semibold text-white ${danger ? 'bg-[#C2412D]' : 'bg-primary'}`}
          >
            {confirmLabel}
          </button>
        </div>
      </section>
    </div>
  )
}
