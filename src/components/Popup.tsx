import { useEffect, useId, type ReactNode } from 'react'

interface Props {
  title: ReactNode
  subtitle?: ReactNode
  onClose: () => void
  /** Optional icon button at the top right. */
  corner?: ReactNode
  children: ReactNode
}

/** A card over the screen, placed high so the keyboard does not cover it (Finish workout). */
export function Popup({ title, subtitle, onClose, corner, children }: Props) {
  const titleId = useId()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="absolute inset-x-4 top-[max(12dvh,calc(env(safe-area-inset-top)+16px))] mx-auto flex max-h-[calc(88dvh-16px)] max-w-[440px] flex-col gap-3.5 overflow-y-auto rounded-[24px] bg-surface p-5 shadow-[0_12px_32px_rgba(0,0,0,0.18)]"
      >
        <div className="flex items-start gap-2.5">
          <div className="flex flex-1 flex-col gap-0.5">
            <h2 id={titleId} className="m-0 font-display text-[22px] leading-7 font-bold">
              {title}
            </h2>
            {subtitle && <span className="text-[13px] text-muted-text">{subtitle}</span>}
          </div>
          {corner}
        </div>
        {children}
      </section>
    </div>
  )
}
