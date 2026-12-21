const btn =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border border-border bg-surface text-xl disabled:opacity-30'

/** How many sets (R7, v2 R30), with a − and +. Never below `min`; `hint` says why. */
export function SetsStepper({ sets, min = 1, hint, onChange }: { sets: number; min?: number; hint?: string; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[15px] font-semibold">Sets</span>
        {hint && <span className="text-xs text-muted-text">{hint}</span>}
      </span>
      <button type="button" aria-label="Fewer sets" disabled={sets <= min} onClick={() => onChange(sets - 1)} className={btn}>
        −
      </button>
      <span aria-live="polite" className="w-8 text-center font-display text-2xl font-extrabold">
        {sets}
      </span>
      <button type="button" aria-label="More sets" onClick={() => onChange(sets + 1)} className={btn}>
        +
      </button>
    </div>
  )
}
