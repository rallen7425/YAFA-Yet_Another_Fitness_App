// R26 and flag F2: in Safari, a short tip on adding YAFA to the Home Screen,
// which keeps Safari from clearing its data. Shown until dismissed, never in the app itself.

export interface StandaloneEnv {
  navigator: { standalone?: boolean }
  matchMedia: (query: string) => { matches: boolean }
}

/** True when running as the Home Screen app (iPhone's navigator.standalone, or display-mode elsewhere). */
export function isStandalone(env: StandaloneEnv): boolean {
  return env.navigator.standalone === true || env.matchMedia('(display-mode: standalone)').matches
}

export function shouldShowInstallTip({ standalone, dismissed }: { standalone: boolean; dismissed: boolean }): boolean {
  return !standalone && !dismissed
}
