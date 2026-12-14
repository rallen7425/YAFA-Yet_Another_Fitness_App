import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { inputClass, PrimaryButton } from '../../components/Field'
import { getSettings, updateSettings } from '../../db/repo'
import { Saved, SettingsPage } from './SettingsPage'

/** Profile (R25): name only, used in Home's greeting. */
export function Profile() {
  const settings = useLiveQuery(getSettings)
  if (!settings) return <p className="pt-6 text-muted-text">Opening profile…</p>
  return <Form name={settings.name} />
}

function Form({ name: initial }: { name: string }) {
  const [name, setName] = useState(initial)
  const [saved, setSaved] = useState<string | null>(null)
  return (
    <SettingsPage title="Profile">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="profile-name" className="text-[13px] font-semibold text-muted-text">
          Name
        </label>
        <input
          id="profile-name"
          value={name}
          autoComplete="given-name"
          onChange={(e) => {
            setName(e.target.value)
            setSaved(null)
          }}
          className={`${inputClass} font-semibold`}
        />
        <span className="text-[13px] text-muted-text">Used to greet you on Home. Stored only on this phone.</span>
      </div>
      <Saved text={saved} />
      <PrimaryButton
        onClick={() =>
          void updateSettings({ name: name.trim() }).then(() => setSaved('Saved.'))
        }
      >
        Save
      </PrimaryButton>
    </SettingsPage>
  )
}
