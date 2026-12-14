import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { inputClass, PrimaryButton, Select } from '../../components/Field'
import { getSettings, updateSettings } from '../../db/repo'
import type { Settings, WeekDay } from '../../db/schema'
import { parseTarget } from '../../domain/goals'
import { Saved, SettingsPage } from './SettingsPage'

type Key = keyof Settings['goals']
const ROWS: { key: Key; label: string; unit: string }[] = [
  { key: 'workouts', label: 'Workouts per week', unit: 'workouts' },
  { key: 'minutes', label: 'Minutes per week', unit: 'min' },
  { key: 'activeCal', label: 'Active Calories per week', unit: 'cal' },
]
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** Weekly goals (R24, R25): three targets with on/off switches, and the day the week starts. */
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
  const [weekStart, setWeekStart] = useState<WeekDay>(settings.weekStart)
  const [saved, setSaved] = useState<string | null>(null)

  const missing = ROWS.filter((r) => on[r.key] && parseTarget(text[r.key]) === undefined)
  const save = async () => {
    if (missing.length) return
    const goal = (k: Key) => ({ enabled: on[k], target: parseTarget(text[k]) ?? settings.goals[k].target })
    await updateSettings({ goals: { workouts: goal('workouts'), minutes: goal('minutes'), activeCal: goal('activeCal') }, weekStart })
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
            <button
              type="button"
              role="switch"
              aria-checked={on[key]}
              aria-label={`${label} goal`}
              onClick={() => {
                setOn((o) => ({ ...o, [key]: !o[key] }))
                changed()
              }}
              className="-my-1.5 flex h-11 w-[60px] shrink-0 items-center justify-center"
            >
              <span aria-hidden className={`relative h-8 w-[52px] rounded-pill transition-colors ${on[key] ? 'bg-primary' : 'bg-[#8B93A0]'}`}>
                <span className={`absolute top-1 h-6 w-6 rounded-pill bg-white shadow transition-all ${on[key] ? 'left-[24px]' : 'left-1'}`} />
              </span>
            </button>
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
              className={`${inputClass} pr-24 font-semibold disabled:opacity-40`}
            />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-text">{unit}</span>
          </div>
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
          : 'A goal that is off is hidden on Home, and History shows only the count.'}
      </p>
      <Saved text={saved} />
      <PrimaryButton onClick={() => void save()} disabled={missing.length > 0}>
        Save goals
      </PrimaryButton>
    </SettingsPage>
  )
}
