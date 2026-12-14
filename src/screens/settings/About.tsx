import { useEffect, useState } from 'react'
import { SettingsPage } from './SettingsPage'

/** About YAFA (R25, R27): version, and where the data is kept. */
export function About() {
  // Whether Safari has agreed to keep this app's data (flag F2), to check on the phone.
  const [kept, setKept] = useState<boolean | null>(null)
  useEffect(() => {
    let live = true
    void navigator.storage?.persisted?.().then((v) => live && setKept(v))
    return () => {
      live = false
    }
  }, [])
  return (
    <SettingsPage title="About YAFA">
      <div className="flex flex-col gap-0.5">
        <span className="font-display text-xl font-bold">YAFA: Yet Another Fitness App</span>
        <span className="text-[15px] text-muted-text">
          Version {__APP_VERSION__} ({__BUILD_DATE__})
        </span>
      </div>
      <p className="m-0 text-[15px] font-semibold">Your data is stored only on this phone.</p>
      <p className="m-0 text-[15px] text-muted-text">There is no account, no server and no analytics.</p>
      {kept !== null && (
        <p className="m-0 text-[13px] text-muted-text">
          {kept
            ? 'Safari has agreed to keep this app’s data.'
            : 'Safari may clear this app’s data after a week without a visit. Open YAFA from your Home Screen to keep it.'}
        </p>
      )}
    </SettingsPage>
  )
}
