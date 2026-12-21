import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { inputClass, PrimaryButton, Select } from '../../components/Field'
import { getSettings, updateSettings } from '../../db/repo'
import type { Settings, WeekDay } from '../../db/schema'
import { parseMinimum, parseTarget } from '../../domain/goals'
import { Switch } from '../../components/Switch'
import { Saved, SettingsPage } from './SettingsPage'

type Key = keyof Settings['goals']
const ROWS: { key: Key; label: string; unit: string }[] = [
  { key: 'workouts', label: 'Workouts', unit: 'per week' },
  { key: 'minutes', label: 'Minutes', unit: 'min per week' },
  { key: 'activeCal', label: 'Active Calories', unit: 'cal per week' },
]
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** Weekly goals (R24, R25): three targets with on/off switches, the minimum workout time, and the day the week starts. */
export function WeeklyGoals() {
  const settings = useLiveQuery(getSettings)
  if (!settings) return <p className="pt-6 text-muted-text">Opening goals…</p>
  return <Form settings={settings} />
}

function Form({ settings }: { settings: Settings }) {
  const [on, setOn] = useState<Record<Key, boolean>>({
    workouts: settings.goals.workouts.enabled,
    minutes: settings.goals.minutes.enabled,
    activeCal: settings.goals.activeCal.enabled,
  })
  const [text, setText] = useState<Record<Key, string>>({
    workouts: String(settings.goals.workouts.target),
    minutes: String(settings.goals.minutes.target),
    activeCal: String(settings.goals.activeCal.target),
  })
  const [minimum, setMinimum] = useState(String(settings.minWorkoutMinutes))
  const [weekStart, setWeekStart] = useState<WeekDay>(settings.weekStart)
  const [saved, setSaved] = useState<string | null>(null)

  const missing = ROWS.filter((r) => on[r.key] && parseTarget(text[r.key]) === undefined)
  const minMinutes = parseMinimum(minimum)
  const noMinimum = on.workouts && minMinutes === undefined
  const blocked = missing.length > 0 || noMinimum
  const save = async () => {
    if (blocked) return
    const goal = (k: Key) => ({ enabled: on[k], target: parseTarget(text[k]) ?? settings.goals[k].target })
    await updateSettings({
      goals: { workouts: goal('workouts'), minutes: goal('minutes'), activeCal: goal('activeCal') },
      minWorkoutMinutes: minMinutes ?? settings.minWorkoutMinutes,
      weekStart,
    })
    setSaved('Saved. Home and History use these goals.')
  }
  const changed = () => setSaved(null)

  return (
    <SettingsPage title="Weekly goals">
      {ROWS.map(({ key, label, unit }) => (
        <div key={key} className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor={`goal-${key}`} className={`text-[15px] font-semibold ${on[key] ? '' : 'text-muted-text'}`}>
              {label}
            </label>
            <Switch
              on={on[key]}
              label={`${label} goal`}
              onChange={() => {
                setOn((o) => ({ ...o, [key]: !o[key] }))
                changed()
              }}
            />
          </div>
          <div className="relative">
            <input
              id={`goal-${key}`}
              inputMode="numeric"
              disabled={!on[key]}
              value={text[key]}
              onChange={(e) => {
                setText((t) => ({ ...t, [key]: e.target.value.replace(/[^0-9]/g, '') }))
                changed()
              }}
              className={`${inputClass} pr-28 font-semibold disabled:opacity-40`}
            />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-text">{unit}</span>
          </div>
          {key === 'workouts' && (
            <div className="mt-2 flex flex-col gap-1.5 rounded-2xl bg-primary-tint p-3">
              <label htmlFor="goal-minimum" className={`text-sm font-semibold ${on.workouts ? '' : 'text-muted-text'}`}>
                Minimum workout time
              </label>
              <div className="relative">
                <input
                  id="goal-minimum"
                  inputMode="numeric"
                  disabled={!on.workouts}
                  value={minimum}
                  aria-describedby="goal-minimum-hint"
                  onChange={(e) => {
                    setMinimum(e.target.value.replace(/[^0-9]/g, ''))
                    changed()
                  }}
                  className={`${inputClass} pr-14 font-semibold disabled:opacity-40`}
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-text">min</span>
              </div>
              <span id="goal-minimum-hint" className="text-[13px] text-ink">
                Shorter workouts don’t count toward the workouts goal. Their minutes and Active Calories still count.
              </span>
            </div>
          )}
        </div>
      ))}
      <Select
        id="week-start"
        label="Week starts on"
        value={String(weekStart)}
        onChange={(v) => {
          setWeekStart(Number(v) as WeekDay)
          changed()
        }}
      >
        {DAYS.map((d, i) => (
          <option key={d} value={i}>
            {d}
          </option>
        ))}
      </Select>
      <p className="m-0 text-[13px] text-muted-text">
        {missing.length
          ? `Enter a number above zero for ${missing.map((m) => m.label.toLowerCase()).join(' and ')}, or turn it off.`
          : noMinimum
            ? 'Enter a minimum workout time. 0 counts every workout.'
            : 'A goal that is off is hidden on Home, and History shows only the count.'}
      </p>
      <Saved text={saved} />
      <PrimaryButton onClick={() => void save()} disabled={blocked}>
        Save goals
      </PrimaryButton>
    </SettingsPage>
  )
}
