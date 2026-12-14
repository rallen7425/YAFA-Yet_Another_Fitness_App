import { useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { paths } from '../routes.ts'
import { BottomBar } from './BottomBar.tsx'
import { MenuPopup } from './MenuPopup.tsx'

/** Page frame: the screen content, then the bottom bar fixed to the bottom (hidden on the workout log). */
export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  // The workout log has its own back button and Finish button instead (canvas TableD1).
  const showBar = useLocation().pathname !== paths.workout

  return (
    <div className="min-h-dvh pt-[env(safe-area-inset-top)]">
      <main
        className={`mx-auto max-w-[480px] px-4 ${showBar ? 'pb-[calc(88px+env(safe-area-inset-bottom))]' : ''}`}
      >
        <Outlet />
      </main>
      {showBar && <BottomBar onMenu={() => setMenuOpen(true)} />}
      {menuOpen && <MenuPopup onClose={() => setMenuOpen(false)} />}
    </div>
  )
}
