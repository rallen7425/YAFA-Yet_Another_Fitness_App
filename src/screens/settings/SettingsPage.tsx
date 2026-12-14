import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { ChevronLeft } from 'lucide-react'
import { paths } from '../../routes'

/** Frame for the small Menu screens (R25): back, title, a card. */
export function SettingsPage({ title, children }: { title: string; children: ReactNode }) {
  const navigate = useNavigate()
  // Back to where the Menu was opened; Home when opened directly.
  const back = () => ((window.history.state as { idx?: number } | null)?.idx ? navigate(-1) : navigate(paths.home))
  return (
    <div className="pb-6">
      <header className="-ml-2 flex items-center gap-1.5 pt-3.5 pb-2">
        <button type="button" aria-label="Back" onClick={back} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill">
          <ChevronLeft size={24} aria-hidden />
        </button>
        <h1 className="m-0 font-display text-2xl font-bold tracking-[-0.02em]">{title}</h1>
      </header>
      <div className="flex flex-col gap-3.5 rounded-card border border-border bg-surface p-4">{children}</div>
    </div>
  )
}

export function Saved({ text }: { text: string | null }) {
  return text ? (
    <p role="status" className="m-0 text-center text-sm font-semibold text-[#1F7A73]">
      {text}
    </p>
  ) : null
}
