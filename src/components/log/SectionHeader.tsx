import { Pencil } from 'lucide-react'
import type { Section } from '../../db/schema'

const label = 'text-[11px] font-bold uppercase tracking-[0.1em] leading-[14px] pb-[5px]'

/** Slim tinted header that repeats the column labels, with the edit pencil at the far right (R11, R13). */
export function SectionHeader({
  section,
  onEdit,
  first,
  dateLabel,
}: {
  section: Section
  onEdit?: () => void
  first?: boolean
  /** A past workout labels this column with its date (R20). */
  dateLabel?: string
}) {
  return (
    <div
      className={`flex min-h-7 items-end gap-1.5 bg-primary-tint px-3 ${first ? '' : 'border-t border-border'}`}
    >
      <span className={`${label} min-w-0 flex-1 text-primary-hover`}>
        {section}
      </span>
      <span className={`${label} w-[82px] shrink-0 text-muted-text`}>
        Last
      </span>
      <span className="flex w-[82px] shrink-0 items-end justify-between">
        <span className={`${label} text-primary-hover`}>
          {dateLabel ?? 'Today'}
        </span>
        {onEdit && (
          <button
            type="button"
            aria-label={`Edit ${section.toLowerCase()} list`}
            onClick={onEdit}
            className="-mr-2 -mb-px flex h-7 w-11 items-center justify-end pr-2 text-primary-hover"
          >
            <Pencil size={16} aria-hidden />
          </button>
        )}
      </span>
    </div>
  )
}
