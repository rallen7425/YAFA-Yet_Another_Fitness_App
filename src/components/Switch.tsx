/** An on/off switch with a 44px touch target (R29). */
export function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className="-my-1.5 flex h-11 w-[60px] shrink-0 items-center justify-center"
    >
      <span aria-hidden className={`relative h-8 w-[52px] rounded-pill transition-colors ${on ? 'bg-primary' : 'bg-[#8B93A0]'}`}>
        <span className={`absolute top-1 h-6 w-6 rounded-pill bg-white shadow transition-all ${on ? 'left-[24px]' : 'left-1'}`} />
      </span>
    </button>
  )
}

/** A labelled switch row: "One side at a time" and the like. */
export function SwitchRow({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[15px] font-semibold">{label}</span>
      <Switch on={on} label={label} onChange={onChange} />
    </div>
  )
}
