import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Photo } from './Photo'

interface RestaurantRowProps {
  to?: string
  name: string
  detail: string
  photoUrl?: string | null
  showPhoto?: boolean
  aside?: ReactNode
}

/** One place in a list. The whole row opens it when there is somewhere to go. */
export function RestaurantRow({ to, name, detail, photoUrl, showPhoto = true, aside }: RestaurantRowProps) {
  const body = (
    <>
      {showPhoto && <Photo url={photoUrl} width={160} className="h-14 w-14 shrink-0 rounded-md" />}
      <span className="min-w-0 flex-1">
        <span className="block break-words font-semibold text-text">{name}</span>
        <span className="block break-words text-sm text-text-muted">{detail}</span>
      </span>
      {aside}
    </>
  )
  const layout = 'flex min-h-16 items-center gap-3 px-4 py-3'
  if (!to) return <div className={layout}>{body}</div>
  return (
    <Link to={to} className={`${layout} transition-colors duration-fast hover:bg-surface-alt focus-visible:ring-inset focus-visible:ring-offset-0`}>
      {body}
    </Link>
  )
}
