import { Share } from 'lucide-react'
import { updateSettings } from '../db/repo'
import { isStandalone, shouldShowInstallTip } from '../domain/install'

/** Add to Home Screen tip (R26, F2): on Home in Safari, until dismissed; never in the Home Screen app. */
export function InstallTip({ dismissed }: { dismissed: boolean }) {
  const standalone = isStandalone({ navigator: navigator as { standalone?: boolean }, matchMedia: (q) => window.matchMedia(q) })
  if (!shouldShowInstallTip({ standalone, dismissed })) return null
  return (
    <section aria-labelledby="install-tip" className="flex flex-col gap-2 rounded-card border border-primary/30 bg-primary-tint p-4">
      <h2 id="install-tip" className="m-0 text-base font-bold text-primary-hover">
        Add YAFA to your Home Screen
      </h2>
      <p className="m-0 text-sm text-ink">
        In Safari, tap <Share size={15} aria-hidden className="inline align-[-2px]" /> Share, then Add to Home Screen. Open YAFA
        from there. Safari can clear a website’s data after a week without a visit. The Home Screen app keeps it.
      </p>
      <button
        type="button"
        onClick={() => void updateSettings({ installTipShown: true })}
        className="min-h-11 self-start rounded-pill bg-primary px-5 text-[15px] font-semibold text-white"
      >
        Got it
      </button>
    </section>
  )
}
