import { Link, NavLink } from 'react-router-dom'
import { Compass, History, House, ReceiptText, User } from 'lucide-react'
import { useSignedIn } from '../../store/authStore'
import { Mark } from '../Mark'

/** Links along the top on wide screens, in thumb reach at the bottom on phones. */
export function SiteNav() {
  const signedIn = useSignedIn()

  const items = [
    { label: 'Home', icon: House, path: '/' },
    { label: 'Discover', icon: Compass, path: '/discover' },
    { label: 'Pick', icon: ReceiptText, path: '/spin' },
    { label: 'Activity', icon: History, path: '/activity' },
    { label: 'Profile', icon: User, path: signedIn ? '/profile' : '/login' },
  ]

  return (
    <>
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 md:px-8">
        <Link to="/" className="flex min-h-14 items-center gap-2 text-lg font-semibold text-primary">
          <Mark className="h-7 w-7" />
          NoIDK
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex">
            {items.map(({ label, path }) => (
              <li key={label}>
                <NavLink
                  to={path}
                  end
                  className={({ isActive }) =>
                    `inline-flex min-h-14 items-center border-b-2 px-4 text-sm transition-colors duration-fast ${
                      isActive ? 'border-primary font-semibold text-primary' : 'border-transparent text-text-muted hover:text-text'
                    }`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface md:hidden">
        <ul className="mx-auto flex max-w-md">
          {items.map(({ label, icon: Icon, path }) => (
            <li key={label} className="flex-1">
              <NavLink
                to={path}
                end
                className={({ isActive }) =>
                  `flex min-h-16 flex-col items-center justify-center gap-1 text-xs transition-colors duration-fast focus-visible:ring-inset focus-visible:ring-offset-0 ${
                    isActive ? 'font-semibold text-primary' : 'text-text-muted hover:text-text'
                  }`
                }
              >
                <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
