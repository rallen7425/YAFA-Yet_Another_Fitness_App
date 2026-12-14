import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { PrimaryButton } from '../../components/Field'
import { getSettings, updateSettings } from '../../db/repo'
import type { Settings } from '../../db/schema'
import { Saved, SettingsPage } from './SettingsPage'

type Units = Settings['units']

/** Units (R3, R25): lb or kg, miles or km. Only how numbers show; stored values never change. */
export function Units() {
  const settings = useLiveQuery(getSettings)
  if (!settings) return <p className="pt-6 text-muted-text">Opening units…</p>
  return <Form units={settings.units} />
}

function Choice<T extends string>({ legend, value, options, onChange }: {
  legend: string
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <span id={`units-${legend}`} className="text-[13px] font-semibold text-muted-text">
        {legend}
      </span>
      <div role="radiogroup" aria-labelledby={`units-${legend}`} className="flex gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={`min-h-11 flex-1 rounded-pill border px-3 text-[15px] font-semibold ${
              value === o.value ? 'border-ink bg-ink text-white' : 'border-border bg-surface text-ink'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function Form({ units: initial }: { units: Units }) {
  const [units, setUnits] = useState<Units>(initial)
  const [saved, setSaved] = useState<string | null>(null)
  const set = (patch: Partial<Units>) => {
    setUnits((u) => ({ ...u, ...patch }))
    setSaved(null)
  }
  return (
    <SettingsPage title="Units">
      <Choice
        legend="Weight"
        value={units.weight}
        options={[
          { value: 'lb', label: 'Pounds (lb)' },
          { value: 'kg', label: 'Kilograms (kg)' },
        ]}
        onChange={(weight) => set({ weight })}
      />
      <Choice
        legend="Distance"
        value={units.distance}
        options={[
          { value: 'mi', label: 'Miles (mi)' },
          { value: 'km', label: 'Kilometers (km)' },
        ]}
        onChange={(distance) => set({ distance })}
      />
      <p className="m-0 text-[13px] text-muted-text">
        This changes how numbers show. Everything you have saved stays as it is, so you can switch back at any time.
      </p>
      <Saved text={saved} />
      <PrimaryButton onClick={() => void updateSettings({ units }).then(() => setSaved('Saved.'))}>Save units</PrimaryButton>
    </SettingsPage>
  )
}
