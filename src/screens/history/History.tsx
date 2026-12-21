import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight } from 'lucide-react'
import { SaveTemplatePopup } from '../../components/SaveTemplatePopup'
import { Toast } from '../../components/Toast'
import { WeightTrendCard } from '../../components/WeightTrendCard'
import { getSettings, listFinishedWorkouts, listWeights, setsForWorkouts } from '../../db/repo'
import { countsTowardGoal } from '../../domain/goals'
import { exerciseCounts, formatShortDate, formatWeekday, groupByWeek, workoutSummaryLine, workoutTitle } from '../../domain/history'
import type { Workout } from '../../db/schema'
import { useNow } from '../../hooks/useNow'
import { paths } from '../../routes'

const sectionTitle = 'm-0 font-display text-[22px] font-bold tracking-[-0.01em]'

/** History (R19): Weight with its card, a divider, then Workouts by week with the weekly goal count. */
export function History() {
  const now = useNow()
  const location = useLocation()
  const navigate = useNavigate()
  // Finish workout with the box ticked (v2 R31). Asked once: the request is cleared, so a refresh or Back doesn't ask again.
  const request = (location.state as { saveAsTemplate?: string } | null)?.saveAsTemplate
  const [saveFrom, setSaveFrom] = useState(request)
  const [toast, setToast] = useState('')
  useEffect(() => {
    if (request) void navigate(paths.history, { replace: true, state: null })
  }, [request, navigate])
  const settings = useLiveQuery(getSettings)
  const weights = useLiveQuery(listWeights)
  const workouts = useLiveQuery(listFinishedWorkouts)
  const ids = (workouts ?? []).map((w) => w.id).join(',')
  const counts = useLiveQuery(async () => exerciseCounts(await setsForWorkouts(ids ? ids.split(',') : [])), [ids])
  if (!settings || !weights || !workouts || !counts) return <p className="pt-6 text-muted-text">Opening history…</p>

  const goal = settings.goals.workouts
  const min = settings.minWorkoutMinutes
  // With the workouts goal off there is nothing to count toward, so nothing is marked.
  const isCounted = (w: Workout) => !goal.enabled || countsTowardGoal(w, min)
  const anyShort = !workouts.every(isCounted)
  const weeks = groupByWeek(workouts, settings.weekStart, now)
  return (
    <div className="pb-6">
      <header className="pt-5 pb-1.5">
        <h1 className="m-0 font-display text-[28px] font-bold tracking-[-0.02em]">History</h1>
      </header>
      <section aria-labelledby="history-weight" className="flex flex-col gap-2.5 pt-1.5">
        <h2 id="history-weight" className={sectionTitle}>
          Weight
        </h2>
        <WeightTrendCard entries={weights} units={settings.units} now={now} />
      </section>

      <hr className="-mx-4 my-5 border-0 border-t border-border" />

      <section aria-labelledby="history-workouts" className="flex flex-col gap-2.5">
        <h2 id="history-workouts" className={sectionTitle}>
          Workouts
        </h2>

        {weeks.length === 0 && (
          <p className="m-0 rounded-card border border-border bg-surface px-4 py-4 text-[15px] text-muted-text">
            No workouts saved yet. Tap + to record one.
          </p>
        )}
        {weeks.map((week) => {
          const n = week.workouts.filter(isCounted).length
          const count = goal.enabled ? `${n} of ${goal.target} workouts` : `${n} ${n === 1 ? 'workout' : 'workouts'}`
          const headingId = `week-${week.start}`
          return (
            <section key={week.start} aria-labelledby={headingId} className="flex flex-col gap-2.5">
              <div className="flex items-end justify-between px-1 pt-1">
                <h3 id={headingId} className="m-0 text-[13px] font-bold tracking-[0.08em] text-muted-text uppercase">
                  {week.label}
                </h3>
                <span className="text-xs text-muted-text">{count}</span>
              </div>
              <ul className="m-0 list-none overflow-hidden rounded-2xl border border-border bg-surface p-0">
                {week.workouts.map((w, i) => (
                  <li key={w.id}>
                    <Link
                      to={paths.pastWorkout(w.id)}
                      className={`flex min-h-[60px] items-center gap-3 px-3 py-2.5 text-ink ${i ? 'border-t border-border' : ''}`}
                    >
                      <span className="flex w-10 shrink-0 flex-col items-center">
                        <span className="text-[11px] font-bold text-muted-text uppercase">{formatWeekday(w.startedAt)}</span>
                        <span className="text-[13px] font-semibold whitespace-nowrap">{formatShortDate(w.startedAt)}</span>
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-px">
                        <span className="truncate text-[15px] font-semibold">{workoutTitle(w)}</span>
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="truncate text-[13px] text-muted-text">{workoutSummaryLine(w, counts.get(w.id) ?? 0)}</span>
                          {!isCounted(w) && (
                            // R19: outside the truncated text, so it always shows.
                            <span className="shrink-0 rounded-pill bg-border/60 px-2 text-xs leading-[18px] font-semibold">
                              Not counted<span className="sr-only">, under {min} min</span>
                            </span>
                          )}
                        </span>
                      </span>
                      <ChevronRight size={18} aria-hidden className="shrink-0 text-muted-text" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
        {anyShort && (
          <p className="m-0 text-[13px] text-muted-text">
            Workouts under {min} min don’t count toward the workouts goal. Change it in Weekly goals.
          </p>
        )}
        {weeks.length > 0 && <p className="m-0 text-xs text-muted-text">Tap a workout to see its table.</p>}
      </section>
      {saveFrom && (
        <SaveTemplatePopup
          workoutId={saveFrom}
          onClose={() => setSaveFrom(undefined)}
          onSaved={(message) => {
            setSaveFrom(undefined)
            setToast(message)
          }}
        />
      )}
      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </div>
  )
}
