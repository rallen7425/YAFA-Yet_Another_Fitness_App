import { useEffect } from 'react'
import { Link } from 'react-router'
import { Dumbbell, Info, Ruler, Scale, Target, User, type LucideIcon } from 'lucide-react'
import { paths } from '../routes.ts'

const ITEMS: { label: string; to: string; icon: LucideIcon }[] = [
  { label: 'Profile', to: paths.profile, icon: User },
  { label: 'Weekly goals', to: paths.goals, icon: Target },
  { label: 'Workout templates', to: paths.workouts, icon: Dumbbell },
  { label: 'Record weight', to: paths.weight, icon: Scale },
  { label: 'Units', to: paths.units, icon: Ruler },
  { label: 'About YAFA', to: paths.about, icon: Info },
]

/** Menu pop-up (R23), above the Menu tab. Tap outside or Escape closes it. */
export function MenuPopup({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-30 bg-ink/30" onClick={onClose} data-testid="menu-backdrop">
      <div
        role="menu"
        aria-label="Menu"
        className="absolute right-4 bottom-[calc(76px+env(safe-area-inset-bottom))] w-[250px] overflow-hidden rounded-[18px] border border-border bg-surface shadow-[0_12px_32px_rgba(0,0,0,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        {ITEMS.map(({ label, to, icon: Icon }, i) => (
          <Link
            key={label}
            to={to}
            role="menuitem"
            onClick={onClose}
            className={`flex min-h-12 items-center gap-3 px-3.5 text-base font-semibold text-ink ${i ? 'border-t border-border' : ''}`}
          >
            <Icon size={20} aria-hidden className="text-muted-text" />
            {label}
          </Link>
        ))}
      </div>
    </div>
  )
}
