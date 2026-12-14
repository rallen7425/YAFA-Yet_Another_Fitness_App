import { useState } from 'react'
import { Outlet } from 'react-router'
import { BottomBar } from './BottomBar.tsx'
import { MenuPopup } from './MenuPopup.tsx'

/** Page frame: the screen content, then the bottom bar fixed to the bottom. */
export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-dvh pt-[env(safe-area-inset-top)]">
      <main className="mx-auto max-w-[480px] px-4 pb-[calc(88px+env(safe-area-inset-bottom))]">
        <Outlet />
      </main>
      <BottomBar onMenu={() => setMenuOpen(true)} />
      {menuOpen && <MenuPopup onClose={() => setMenuOpen(false)} />}
    </div>
  )
}
