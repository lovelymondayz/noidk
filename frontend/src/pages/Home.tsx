import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LocateFixed } from 'lucide-react'
import { Notice, Skeleton } from '../components/Notice'
import { OrderPad } from '../components/OrderPad'
import { Rating } from '../components/Rating'
import { RestaurantRow } from '../components/RestaurantRow'
import { Slip } from '../components/Slip'
import { FALLBACK, useVisitorLocation } from '../hooks/useVisitorLocation'
import { capital, priceLabel } from '../lib/format'
import { getApi } from '../services/api'
import { useFilterStore } from '../store/filterStore'

interface Restaurant {
  id: string
  name: string
  cuisine: string
  rating: number
  priceRange: number
  imageUrl: string | null
  distanceKm?: number
}

export function Home() {
  const navigate = useNavigate()
  const { mood, budget, distanceKm, cuisine, coords, reset } = useFilterStore()
  const { status, request } = useVisitorLocation()
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let stale = false
    const fetchRestaurants = async () => {
      try {
        const params = new URLSearchParams()
        if (mood) params.set('mood', mood)
        if (budget) params.set('budget', budget.toString())
        if (cuisine) params.set('cuisine', cuisine)
        if (distanceKm) params.set('dist', distanceKm.toString())
        // The API only filters on distance when it knows from where.
        const from = coords ?? (distanceKm ? FALLBACK : null)
        if (from) {
          params.set('lat', from.lat.toString())
          params.set('lon', from.lon.toString())
        }

        const res = await getApi().get<{ data: { restaurants: Restaurant[] | null } }>(`/restaurants?${params.toString()}`)
        if (stale) return
        setRestaurants(res.data.restaurants || [])
        setFailed(false)
      } catch {
        if (stale) return
        setRestaurants([])
        setFailed(true)
      } finally {
        if (!stale) setLoading(false)
      }
    }
    fetchRestaurants()
    return () => { stale = true }
  }, [mood, budget, distanceKm, cuisine, coords, attempt])

  const count = restaurants.length
  const nothing = !loading && !failed && count === 0

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      <section aria-labelledby="ask">
        <h1 id="ask" className="text-3xl font-semibold text-text md:text-4xl">Where are we eating?</h1>
        <p className="mt-2 text-text-muted">Fill in what matters and leave the rest. NoIDK picks one place.</p>

        <Slip className="mt-6">
          <OrderPad />
          <p className="mt-3 min-h-5 text-sm text-text-muted" role="status">
            {loading ? 'Counting places…' : failed ? '' : nothing ? 'No place matches all of that.' : `${count} ${count === 1 ? 'place fits' : 'places fit'}.`}
          </p>
          <button type="button" onClick={() => navigate('/spin', { state: { auto: true } })} disabled={nothing} className="btn btn-primary mt-3 w-full">
            Pick for me
          </button>
          {nothing && <button type="button" onClick={reset} className="btn btn-outline mt-3 w-full">Clear the pad</button>}
        </Slip>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
          {status !== 'success' && (
            <button type="button" onClick={request} disabled={status === 'loading'} className="btn btn-outline">
              <LocateFixed size={20} strokeWidth={1.5} aria-hidden="true" />
              {status === 'loading' ? 'Finding you…' : 'Use my location'}
            </button>
          )}
          <p className="basis-48 flex-1 text-sm text-text-muted">
            {status === 'success'
              ? 'Distances are measured from where you are.'
              : status === 'error'
                ? "Couldn't get your location. Allow it in your browser, or carry on: distances count from central Jakarta."
                : 'Until then, distances count from central Jakarta.'}
          </p>
        </div>
      </section>

      <section aria-labelledby="places">
        <h2 id="places" className="text-xl font-semibold text-text">{coords || distanceKm ? 'Closest first' : 'Best rated'}</h2>
        <div className="mt-4">
          {loading ? (
            <Skeleton label="Loading restaurants" rows={5} />
          ) : failed ? (
            <Notice alert title="Couldn't load restaurants" text="Check your connection, then try again.">
              <button type="button" onClick={() => setAttempt(attempt + 1)} className="btn btn-primary">Try again</button>
            </Notice>
          ) : nothing ? (
            <p className="text-text-muted">Loosen one line on the pad and places show up here.</p>
          ) : (
            <ul className="panel divide-y divide-border overflow-hidden">
              {restaurants.slice(0, 6).map((r) => (
                <li key={r.id}>
                  <RestaurantRow
                    to={`/restaurants/${r.id}`}
                    name={r.name}
                    detail={[capital(r.cuisine), priceLabel(r.priceRange), r.distanceKm !== undefined && `${r.distanceKm} km`].filter(Boolean).join(', ')}
                    photoUrl={r.imageUrl}
                    aside={<Rating value={r.rating} />}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/search" className="btn btn-outline">Search all places</Link>
          <Link to="/dont-make-me-choose" className="btn btn-outline">Ask me 3 questions</Link>
        </div>
      </section>
    </div>
  )
}
