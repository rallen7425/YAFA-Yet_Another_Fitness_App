import { Plus } from 'lucide-react'
import type { Exercise, WorkoutEntry, WorkoutSet } from '../../db/schema'
import { cardioLabel } from '../../domain/cardio'
import { groupBySection, loggedOnly } from '../../domain/entries'
import { cardioLines, formatSetLine, treadmillLine, type DisplayUnits } from '../../domain/format'
import { doneSetCount, groupSets, nextSetMarker } from '../../domain/sets'
import { SectionHeader } from './SectionHeader'

interface Props {
  entries: WorkoutEntry[]
  exercises: Map<string, Exercise>
  /** Today's saved sets, by exercise id, in set order. */
  today: Map<string, WorkoutSet[]>
  last: Map<string, WorkoutSet[]>
  units: DisplayUnits
  /** Tap a row to log. Left out, rows are read-only (a past workout before Edit). */
  onOpen?: (index: number) => void
  /** Section pencils; left out on a past workout. */
  onEditSection?: (section: WorkoutEntry['section']) => void
  /** The "+ Add exercise" line; left out on a past workout. */
  onAdd?: () => void
  /** A past workout labels the second column with its date and shows no next-set markers (R20). */
  dateLabel?: string
  /** Viewing a past workout: hide exercises with no saved sets and sections left empty (R20). */
  loggedOnly?: boolean
}

const line = 'h-6 leading-6 whitespace-nowrap tabular-nums text-sm'
const col = 'flex w-[82px] shrink-0 flex-col'

function Marker({ text }: { text: string }) {
  return (
    <span className="mt-px h-[22px] self-start rounded-lg border-[1.5px] border-dashed border-primary px-2 text-xs leading-5 font-bold whitespace-nowrap text-primary">
      {text}
    </span>
  )
}

/** One table: Exercise | Last | Today, one line per set (R11). */
export function LogTable({ entries, exercises, today, last, units, onOpen, onEditSection, onAdd, dateLabel, loggedOnly: logged }: Props) {
  const all = groupBySection(entries)
  const groups = logged ? loggedOnly(all, new Set([...today].filter(([, s]) => s.length).map(([id]) => id))) : all
  return (
    <section aria-label="Workout log" className="overflow-hidden rounded-2xl border border-border bg-surface">
      {groups.length === 0 && (
        <p className="m-0 px-3 py-4 text-sm text-muted-text">
          {logged ? 'No sets were logged. Tap Edit to add them.' : 'No exercises yet. Pick a template above, or add an exercise.'}
        </p>
      )}
      {groups.map((g, gi) => (
        <div key={g.section}>
          <SectionHeader
            section={g.section}
            first={gi === 0}
            dateLabel={dateLabel}
            onEdit={onEditSection && (() => onEditSection(g.section))}
          />
          {g.items.map(({ entry, index }) => {
            const ex = exercises.get(entry.exerciseId)
            if (!ex) return null
            const saved = today.get(ex.id) ?? []
            const prev = last.get(ex.id) ?? []
            const isCardio = ex.type === 'Cardio'
            const cl = isCardio ? cardioLabel(ex.name) : undefined
            const details = isCardio && saved[0] ? treadmillLine(saved[0], units.distance) : []
            const cardioMarker = saved.length ? null : 'Log'
            // A past workout shows no next-set markers; in Edit an empty exercise shows Log (R20).
            const pastMarker = onOpen && !saved.length ? 'Log' : null
            // One line per set; a one-side set counts once both sides are saved (E1).
            const doneSets = doneSetCount(saved, !!ex.oneSide)
            const marker = dateLabel
              ? pastMarker
              : isCardio
                ? cardioMarker
                : nextSetMarker(doneSets, entry.sets, entry.done, saved.length > 0)
            const Row = onOpen ? 'button' : 'div'
            return (
              <Row
                key={`${entry.exerciseId}-${index}`}
                data-testid="log-row"
                {...(onOpen ? { type: 'button' as const, onClick: () => onOpen(index) } : {})}
                className="flex min-h-11 w-full flex-col gap-1 border-t border-border bg-surface px-3 py-2.5 text-left text-ink"
              >
                <span className="flex w-full items-start gap-1.5">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="flex h-6 min-w-0 items-center gap-1.5">
                      <span className="min-w-0 truncate text-[15px] leading-6 font-semibold" data-testid="exercise-name">
                        {cl ? cl.title : ex.name}
                      </span>
                      {ex.oneSide && !isCardio && (
                        // E1: the tag never wraps; the name truncates first.
                        <span
                          data-testid="side-tag"
                          aria-label="one side at a time"
                          className="shrink-0 rounded-md bg-primary-tint px-1.5 text-[11px] leading-[18px] font-bold whitespace-nowrap text-primary-hover"
                        >
                          R+L
                        </span>
                      )}
                    </span>
                    {cl?.sub && <span className="h-6 text-xs leading-6 text-muted-text">{cl.sub}</span>}
                  </span>
                  <span className={col}>
                    {(isCardio
                      ? prev.slice(0, 1).flatMap((s) => cardioLines(s, units))
                      : groupSets(prev).map((g) => formatSetLine(ex.type, g, units))
                    ).map((t, i) => (
                      <span key={i} className={`${line} text-muted-text`}>
                        {t}
                      </span>
                    ))}
                  </span>
                  <span className={col}>
                    {(isCardio
                      ? saved.slice(0, 1).flatMap((s) => cardioLines(s, units))
                      : groupSets(saved).map((g) => formatSetLine(ex.type, g, units))
                    ).map((t, i) => (
                      <span key={i} className={`${line} font-bold`}>
                        {t}
                      </span>
                    ))}
                    {marker && <Marker text={marker} />}
                  </span>
                </span>
                {details.length > 0 && (
                  // v2 R11: what the treadmill showed at the end, across the row like a note.
                  <span data-testid="treadmill-details" className="text-xs leading-[18px] text-muted-text">
                    {details.map((d, i) => (
                      <span key={d.label}>
                        {i > 0 && ' · '}
                        <span className="font-bold text-ink">{d.label}</span> {d.text}
                      </span>
                    ))}
                  </span>
                )}
                {entry.note?.trim() && (
                  // R11: the note on its own line across the row, wrapping. Edited only in the set panel.
                  <span data-testid="exercise-note" className="text-xs leading-[18px] break-words text-muted-text">
                    <span className="font-bold text-ink">Note:</span> {entry.note.trim()}
                  </span>
                )}
              </Row>
            )
          })}
        </div>
      ))}
      {onAdd && (
        <button
          type="button"
          onClick={onAdd}
          className="flex min-h-11 w-full items-center gap-1.5 border-t border-border bg-surface px-3 text-sm font-semibold text-primary"
        >
          <Plus size={16} strokeWidth={2.5} aria-hidden />
          Add exercise
        </button>
      )}
    </section>
  )
}
