import { useState } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import type { Section } from '../../db/schema'
import { BottomSheet } from '../BottomSheet'
import { PrimaryButton } from '../Field'
import { DragHandle, SortableGroup, SortableItem } from '../Sortable'

export interface SectionItem {
  exerciseId: string
  name: string
  savedCount: number
}

interface Props {
  section: Section
  items: SectionItem[]
  onMove: (exerciseId: string, dir: -1 | 1) => void
  /** Drag and drop: put one exercise in another's place. */
  onReorder: (fromId: string, toId: string) => void
  onRemove: (exerciseId: string) => void
  /** Opens Add exercise for this section (or the cardio panel). */
  onAdd: () => void
  onClose: () => void
  /** Whose list changes: today's in a live workout, or a past workout's (R20). */
  subtitle?: string
}

const iconBtn =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-pill text-muted-text disabled:opacity-30'

function Row({
  item,
  first,
  last,
  confirming,
  setConfirming,
  onMove,
  onRemove,
}: {
  item: SectionItem
  first: boolean
  last: boolean
  confirming: boolean
  setConfirming: (id: string | null) => void
  onMove: Props['onMove']
  onRemove: Props['onRemove']
}) {
  return (
    <SortableItem
      id={item.exerciseId}
      as="li"
      className="flex min-h-12 items-center gap-1 border-t border-border bg-surface pl-2 first:border-t-0"
    >
      {(handle) => confirming ? (
        <>
          <span className="min-w-0 flex-1 pl-1 text-sm">
            Remove {item.name} and its {item.savedCount} saved {item.savedCount === 1 ? 'set' : 'sets'}?
          </span>
          <button type="button" onClick={() => setConfirming(null)} className="min-h-11 px-2 text-sm font-semibold">
            Keep
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirming(null)
              onRemove(item.exerciseId)
            }}
            className="min-h-11 px-3 text-sm font-bold text-ink underline"
          >
            Remove
          </button>
        </>
      ) : (
        <>
          <DragHandle label={`Drag ${item.name}`} handle={handle} />
          <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{item.name}</span>
          <button
            type="button"
            aria-label={`Move ${item.name} up`}
            disabled={first}
            onClick={() => onMove(item.exerciseId, -1)}
            className={iconBtn}
          >
            <ArrowUp size={18} aria-hidden />
          </button>
          <button
            type="button"
            aria-label={`Move ${item.name} down`}
            disabled={last}
            onClick={() => onMove(item.exerciseId, 1)}
            className={iconBtn}
          >
            <ArrowDown size={18} aria-hidden />
          </button>
          <button
            type="button"
            aria-label={`Remove ${item.name}`}
            onClick={() => (item.savedCount > 0 ? setConfirming(item.exerciseId) : onRemove(item.exerciseId))}
            className={iconBtn}
          >
            <Trash2 size={18} aria-hidden />
          </button>
        </>
      )}
    </SortableItem>
  )
}

/** The section pencil (R13): drag, move up or down, remove, or add, for this workout only. */
export function SectionEditPanel({
  section,
  items,
  onMove,
  onReorder,
  onRemove,
  onAdd,
  onClose,
  subtitle = 'Changes apply to today only.',
}: Props) {
  const [confirming, setConfirming] = useState<string | null>(null)
  return (
    <BottomSheet label={`Edit ${section}`} title={section} subtitle={subtitle} onClose={onClose}>
      <div className="mb-3.5 overflow-hidden rounded-[14px] border border-border">
        <SortableGroup ids={items.map((i) => i.exerciseId)} onReorder={onReorder}>
          <ul className="m-0 list-none p-0">
            {items.map((item, i) => (
              <Row
                key={item.exerciseId}
                item={item}
                first={i === 0}
                last={i === items.length - 1}
                confirming={confirming === item.exerciseId}
                setConfirming={setConfirming}
                onMove={onMove}
                onRemove={onRemove}
              />
            ))}
          </ul>
        </SortableGroup>
        <button
          type="button"
          onClick={onAdd}
          className={`flex min-h-12 w-full items-center gap-1.5 bg-surface px-3 text-[15px] font-semibold text-primary ${
            items.length ? 'border-t border-border' : ''
          }`}
        >
          <Plus size={16} strokeWidth={2.5} aria-hidden />
          Add exercise
        </button>
      </div>
      <PrimaryButton onClick={onClose}>Done</PrimaryButton>
    </BottomSheet>
  )
}
