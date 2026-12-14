import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { useKeyboardInset } from '../hooks/useKeyboardInset'

interface Props {
  label: string
  title: ReactNode
  subtitle?: ReactNode
  onClose: () => void
  /** Fixed tall sheet (Add exercise) instead of fitting its content. */
  tall?: boolean
  children: ReactNode
}

/** A panel that slides up from the bottom (set, cardio, Add exercise). Tap outside or Escape closes it. */
export function BottomSheet({ label, title, subtitle, onClose, tall, children }: Props) {
  const { bottom, visibleHeight } = useKeyboardInset()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} data-testid="sheet-backdrop" />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={label}
        style={{
          bottom,
          maxHeight: visibleHeight - 24,
          height: tall ? Math.min(visibleHeight - 24, 700) : undefined,
        }}
        className="absolute inset-x-0 mx-auto flex max-w-[480px] flex-col overflow-y-auto rounded-t-[28px] bg-surface px-4 pt-3 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-lg"
      >
        <div aria-hidden className="mx-auto mb-3 h-[5px] w-10 shrink-0 rounded-pill bg-border" />
        <div className="mb-3.5 flex items-start gap-2.5">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h2 className="m-0 truncate font-display text-[22px] font-bold">{title}</h2>
            {subtitle && <span className="text-[13px] text-muted-text">{subtitle}</span>}
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border border-border bg-surface"
          >
            <X size={18} aria-hidden />
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}
