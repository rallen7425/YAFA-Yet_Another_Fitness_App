import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

export const inputClass =
  'w-full min-h-12 rounded-input border border-border bg-surface px-3 font-[inherit] text-base text-ink'

/** A labelled select with the canvas's chevron. Text is 16px so Safari does not zoom. */
export function Select({
  id,
  label,
  value,
  onChange,
  children,
  hideLabel,
  disabled,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
  hideLabel?: boolean
  disabled?: boolean
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'text-[13px] font-semibold text-muted-text'}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} appearance-none pr-10 font-semibold disabled:bg-mist disabled:opacity-50`}
        >
          {children}
        </select>
        <ChevronDown
          size={18}
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2"
        />
      </div>
    </div>
  )
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  large,
  compact,
}: {
  children: ReactNode
  onClick: () => void
  disabled?: boolean
  large?: boolean
  /** 44px tall, for tight spots such as above the keyboard. */
  compact?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex w-full items-center justify-center gap-2 rounded-pill bg-primary font-semibold text-white disabled:opacity-40 ${
        large ? 'min-h-14 text-[17px]' : compact ? 'min-h-11 text-base' : 'min-h-[52px] text-base'
      }`}
    >
      {children}
    </button>
  )
}

/** A number field with its unit inside. Whole numbers unless `decimal`. */
export function NumberField({ id, label, unit, value, placeholder, decimal, error, onChange }: {
  id: string
  label: string
  unit?: string
  value: string
  placeholder?: string
  decimal?: boolean
  /** Shown under the field, which is marked invalid. */
  error?: string
  onChange: (v: string) => void
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-muted-text">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          inputMode={decimal ? 'decimal' : 'numeric'}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value.replace(decimal ? /[^0-9.]/g : /[^0-9]/g, ''))}
          className={`${inputClass} font-semibold ${unit && unit.length > 3 ? 'pr-14' : 'pr-12'} ${error ? 'border-danger' : ''}`}
        />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-text">{unit}</span>
      </div>
      {error && (
        <span id={`${id}-error`} role="alert" className="text-[13px] text-danger">
          {error}
        </span>
      )}
    </div>
  )
}
