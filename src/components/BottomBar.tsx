import { NavLink } from 'react-router'
import { Dumbbell, History, House, Menu, Plus, type LucideIcon } from 'lucide-react'
import { paths } from '../routes.ts'

type Tab = { label: string; to: string; icon: LucideIcon }

const leftTabs: Tab[] = [
  { label: 'Home', to: paths.home, icon: House },
  { label: 'Workouts', to: paths.workouts, icon: Dumbbell },
]
const rightTabs: Tab[] = [{ label: 'History', to: paths.history, icon: History }]

const itemClass = 'flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium'

function TabLink({ tab }: { tab: Tab }) {
  const Icon = tab.icon
  return (
    <NavLink
      to={tab.to}
      end={tab.to === paths.home}
      className={({ isActive }) => `${itemClass} ${isActive ? 'text-primary' : 'text-muted-text'}`}
    >
      <Icon size={22} strokeWidth={2} aria-hidden />
      <span>{tab.label}</span>
    </NavLink>
  )
}

/** Bottom bar on the main screens: Home, Workouts, +, History, Menu (spec section 2). */
export function BottomBar({ onMenu }: { onMenu: () => void }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex h-16 max-w-[480px] items-center px-2">
        {leftTabs.map((tab) => (
          <TabLink key={tab.to} tab={tab} />
        ))}
        <div className="flex flex-1 justify-center">
          <NavLink
            to={paths.workout}
            aria-label="Start workout"
            className={({ isActive }) =>
              `flex h-12 w-12 items-center justify-center rounded-pill text-white shadow-md ${
                isActive ? 'bg-primary-hover' : 'bg-primary'
              }`
            }
          >
            <Plus size={26} strokeWidth={2.5} aria-hidden />
          </NavLink>
        </div>
        {rightTabs.map((tab) => (
          <TabLink key={tab.to} tab={tab} />
        ))}
        <button type="button" onClick={onMenu} className={`${itemClass} text-muted-text`}>
          <Menu size={22} strokeWidth={2} aria-hidden />
          <span>Menu</span>
        </button>
      </div>
    </nav>
  )
}
