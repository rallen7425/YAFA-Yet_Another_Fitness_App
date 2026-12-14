import type { CSSProperties, ReactNode } from 'react'
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DraggableAttributes,
  type DraggableSyntheticListeners,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'

// Drag to reorder, shared by the template editor (R7) and the section editor (R13).
// Each list holds one section, so an exercise can only move within its section.
// Move up and move down stay available as a fallback (plan section 2).

export function SortableGroup({
  ids,
  onReorder,
  children,
}: {
  ids: string[]
  onReorder: (fromId: string, toId: string) => void
  children: ReactNode
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (over && active.id !== over.id) onReorder(String(active.id), String(over.id))
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  )
}

export interface Handle {
  attributes: DraggableAttributes
  listeners: DraggableSyntheticListeners
}

/** One draggable row. Renders as an li or a div; children get the drag handle's props. */
export function SortableItem({
  id,
  as = 'div',
  className,
  children,
}: {
  id: string
  as?: 'div' | 'li'
  className?: string
  children: (handle: Handle) => ReactNode
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })
  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
    position: 'relative',
    zIndex: isDragging ? 10 : undefined,
    boxShadow: isDragging ? '0 6px 16px rgba(0,0,0,0.12)' : undefined,
  }
  const Tag = as
  return (
    <Tag ref={setNodeRef} style={style} className={className}>
      {children({ attributes, listeners })}
    </Tag>
  )
}

/** The grip a finger drags. touch-action none lets iPhone drag instead of scroll. */
export function DragHandle({ label, handle }: { label: string; handle: Handle }) {
  return (
    <button
      type="button"
      aria-label={label}
      {...handle.attributes}
      {...handle.listeners}
      style={{ touchAction: 'none' }}
      className="-ml-1 flex h-11 w-8 shrink-0 cursor-grab items-center justify-center text-muted-label"
    >
      <GripVertical size={18} aria-hidden />
    </button>
  )
}
