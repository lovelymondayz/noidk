import { NavLink } from 'react-router-dom'
import { Dices, History, House, Search, User } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

export function BottomNav() {
  const { isAuthenticated } = useAuthStore()

  const navItems = [
    { label: 'Home', icon: House, path: '/' },
    { label: 'Discover', icon: Search, path: '/discover' },
    { label: 'Spin', icon: Dices, path: '/spin' },
    { label: 'Activity', icon: History, path: '/activity' },
    { label: 'Profile', icon: User, path: isAuthenticated ? '/profile' : '/login' },
  ]

  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface px-4 py-2">
      <ul className="mx-auto flex max-w-md justify-around">
        {navItems.map(({ label, icon: Icon, path }) => (
          <li key={path}>
            <NavLink
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 rounded-xl px-3 py-2 text-xs font-medium transition-colors duration-fast ${
                  isActive ? 'text-primary-active' : 'text-text-muted hover:text-text'
                }`
              }
            >
              <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
