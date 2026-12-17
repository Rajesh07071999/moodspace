import { BookOpen, CalendarDays, Globe2, Heart, Sparkles, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useMediaQuery } from '../../hooks/useMediaQuery'

const ITEMS = [
  { to: '/', label: 'World', icon: Globe2 },
  { to: '/mood', label: 'Mood', icon: Heart },
  { to: '/ai', label: 'AI', icon: Sparkles },
  { to: '/journal', label: 'Journal', icon: BookOpen },
  { to: '/history', label: 'History', icon: CalendarDays },
  { to: '/you', label: 'You', icon: UserRound },
]

export function AppNav() {
  const desktop = useMediaQuery('(min-width: 960px)')

  if (desktop) {
    return (
      <nav className="glass pointer-events-auto absolute left-1/2 top-[max(20px,var(--safe-top))] z-30 flex -translate-x-1/2 items-center gap-1 rounded-full px-2 py-2">
        {ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `touch-target inline-flex items-center gap-2 rounded-full px-4 text-sm font-semibold ${
                  isActive ? 'bg-[linear-gradient(90deg,#ff7eb3,#ff4f9a)] text-white' : 'text-[var(--ms-muted)]'
                }`
              }
            >
              <Icon size={16} />
              {item.label}
            </NavLink>
          )
        })}
      </nav>
    )
  }

  return (
    <nav className="glass safe-bottom pointer-events-auto fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 px-[max(4px,var(--safe-left))] pt-1" style={{ paddingRight: 'max(4px, var(--safe-right))' }}>
      {ITEMS.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `touch-target flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-0.5 py-1.5 text-[10px] font-bold leading-none min-[360px]:text-[11px] ${
                isActive ? 'bg-[#ffe0ee] text-[var(--ms-accent)]' : 'text-[var(--ms-muted)]'
              }`
            }
          >
            <Icon size={20} />
            {item.label}
          </NavLink>
        )
      })}
    </nav>
  )
}
