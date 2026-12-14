/** Placeholder for the Menu pop-up (built in M5). Tap outside to close. */
export function MenuPopup({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-30 bg-ink/30" onClick={onClose} data-testid="menu-backdrop">
      <div
        role="dialog"
        aria-label="Menu"
        className="absolute right-3 bottom-[calc(80px+env(safe-area-inset-bottom))] w-60 rounded-card border border-border bg-surface p-4 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="font-display text-lg font-semibold">Menu</p>
        <p className="mt-1 text-sm text-muted-text">Profile, goals, units and more arrive in a later update.</p>
      </div>
    </div>
  )
}
