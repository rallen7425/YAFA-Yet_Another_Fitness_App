import type { ReactNode } from 'react'

/** A simple screen used until the real screen is built. */
export function Placeholder({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="pt-6">
      <h1 className="font-display text-[28px] leading-tight font-semibold">{title}</h1>
      <div className="mt-4 rounded-card border border-border bg-surface p-5 text-[15px] text-muted-text">{children}</div>
    </section>
  )
}
