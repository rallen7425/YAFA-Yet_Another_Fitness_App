import { describe, expect, it } from 'vitest'
import { isStandalone, shouldShowInstallTip } from './install'

describe('Add to Home Screen tip (R26, F2)', () => {
  it('shows in Safari until dismissed', () => {
    expect(shouldShowInstallTip({ standalone: false, dismissed: false })).toBe(true)
    expect(shouldShowInstallTip({ standalone: false, dismissed: true })).toBe(false)
  })
  it('never shows in the Home Screen app', () => {
    expect(shouldShowInstallTip({ standalone: true, dismissed: false })).toBe(false)
  })
  it('detects the Home Screen app on iPhone and in other browsers', () => {
    expect(isStandalone({ navigator: { standalone: true }, matchMedia: () => ({ matches: false }) })).toBe(true)
    expect(isStandalone({ navigator: {}, matchMedia: () => ({ matches: true }) })).toBe(true)
    expect(isStandalone({ navigator: { standalone: false }, matchMedia: () => ({ matches: false }) })).toBe(false)
  })
})

