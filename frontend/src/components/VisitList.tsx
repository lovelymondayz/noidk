import { shortDate } from '../lib/format'
import type { Visit } from '../hooks/useHistory'
import { Rating } from './Rating'
import { RestaurantRow } from './RestaurantRow'

export function VisitList({ visits }: { visits: Visit[] }) {
  return (
    <ul className="panel divide-y divide-border overflow-hidden">
      {/* The id is the restaurant's, so the same place can come up twice. */}
      {visits.map((v) => (
        <li key={`${v.id}-${v.visitedAt}`}>
          <RestaurantRow
            to={`/restaurants/${v.id}`}
            name={v.name}
            detail={`${shortDate(v.visitedAt)}${v.wouldReturn ? ", you'd go back" : ''}`}
            photoUrl={v.imageUrl}
            aside={v.rating ? <Rating value={v.rating} /> : undefined}
          />
        </li>
      ))}
    </ul>
  )
}
