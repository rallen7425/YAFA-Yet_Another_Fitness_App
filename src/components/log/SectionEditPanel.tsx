import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { Section } from "../../db/schema";
import { BottomSheet } from "../BottomSheet";
import { PrimaryButton } from "../Field";

export interface SectionItem {
  exerciseId: string;
  name: string;
  savedCount: number;
}

interface Props {
  section: Section;
  items: SectionItem[];
  onMove: (exerciseId: string, dir: -1 | 1) => void;
  onRemove: (exerciseId: string) => void;
  /** Opens Add exercise for this section (or the cardio panel). */
  onAdd: () => void;
  onClose: () => void;
}

const iconBtn =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-pill text-muted-text disabled:opacity-30";

/** The section pencil (R13): reorder or remove this section's exercises, for today only. */
export function SectionEditPanel({
  section,
  items,
  onMove,
  onRemove,
  onAdd,
  onClose,
}: Props) {
  const [confirming, setConfirming] = useState<string | null>(null);
  return (
    <BottomSheet
      label={`Edit ${section}`}
      title={section}
      subtitle="Changes apply to today only."
      onClose={onClose}
    >
      <div className="mb-3.5 overflow-hidden rounded-[14px] border border-border">
        <ul className="m-0 list-none p-0">
          {items.map((item, i) => (
            <li
              key={item.exerciseId}
              className="flex min-h-12 items-center gap-1 border-t border-border pl-3 first:border-t-0"
            >
              {confirming === item.exerciseId ? (
                <>
                  <span className="min-w-0 flex-1 text-sm">
                    Remove {item.name} and its {item.savedCount} saved{" "}
                    {item.savedCount === 1 ? "set" : "sets"}?
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfirming(null)}
                    className="min-h-11 px-2 text-sm font-semibold"
                  >
                    Keep
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirming(null);
                      onRemove(item.exerciseId);
                    }}
                    className="min-h-11 px-3 text-sm font-bold text-ink underline"
                  >
                    Remove
                  </button>
                </>
              ) : (
                <>
                  <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">
                    {item.name}
                  </span>
                  <button
                    type="button"
                    aria-label={`Move ${item.name} up`}
                    disabled={i === 0}
                    onClick={() => onMove(item.exerciseId, -1)}
                    className={iconBtn}
                  >
                    <ArrowUp size={18} aria-hidden />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${item.name} down`}
                    disabled={i === items.length - 1}
                    onClick={() => onMove(item.exerciseId, 1)}
                    className={iconBtn}
                  >
                    <ArrowDown size={18} aria-hidden />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() =>
                      item.savedCount > 0
                        ? setConfirming(item.exerciseId)
                        : onRemove(item.exerciseId)
                    }
                    className={iconBtn}
                  >
                    <Trash2 size={18} aria-hidden />
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={onAdd}
          className={`flex min-h-12 w-full items-center gap-1.5 bg-surface px-3 text-[15px] font-semibold text-primary ${
            items.length ? "border-t border-border" : ""
          }`}
        >
          <Plus size={16} strokeWidth={2.5} aria-hidden />
          Add exercise
        </button>
      </div>
      <PrimaryButton onClick={onClose}>Done</PrimaryButton>
    </BottomSheet>
  );
}
