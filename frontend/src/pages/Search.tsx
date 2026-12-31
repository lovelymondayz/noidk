import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Notice, Skeleton } from '../components/Notice'
import { Rating } from '../components/Rating'
import { RestaurantRow } from '../components/RestaurantRow'
import { capital } from '../lib/format'
import { getApi } from '../services/api'

interface SearchResult {
  id: string
  name: string
  cuisine: string
  rating: number
  priceRange: number
  address: string
  type: string
}

export function Search() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const term = query.trim()
  const ready = term.length >= 2

  useEffect(() => {
    setFailed(false)
    if (!ready) {
      setResults([])
      setLoading(false)
      return
    }
    // Wait for a pause in typing, and ignore answers to an older question.
    let stale = false
    setLoading(true)
    const timer = window.setTimeout(() => {
      getApi().get<{ data: { results: SearchResult[] | null } }>(`/search?q=${encodeURIComponent(term)}`)
        .then((res) => { if (!stale) setResults(res.data.results || []) })
        .catch(() => { if (!stale) { setResults([]); setFailed(true) } })
        .finally(() => { if (!stale) setLoading(false) })
    }, 200)
    return () => { stale = true; window.clearTimeout(timer) }
  }, [term, ready])

  const places = results.filter((r) => r.type === 'restaurant')
  const dishes = results.filter((r) => r.type !== 'restaurant')

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-semibold text-text">Search</h1>
      <div className="mb-8 mt-4">
        <label htmlFor="q" className="mb-1 block text-sm font-semibold">Restaurant, dish, cuisine or street</label>
        <input id="q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ramen" autoComplete="off" className="field" />
      </div>

      {!ready ? (
        <p className="text-text-muted">Type at least two letters.</p>
      ) : loading ? (
        <Skeleton label="Searching" />
      ) : failed ? (
        <Notice alert title="Search didn't work" text="Check your connection, then change a letter to try again." />
      ) : results.length === 0 ? (
        <Notice title={`Nothing found for "${term}"`} text="Try a shorter word, or a cuisine such as Indonesian." />
      ) : (
        <div className="space-y-8">
          {places.length > 0 && (
            <section aria-labelledby="places">
              <h2 id="places" className="mb-3 text-xl font-semibold text-text">Places</h2>
              <ul className="panel divide-y divide-border overflow-hidden">
                {places.map((r) => (
                  <li key={r.id}>
                    <RestaurantRow to={`/restaurants/${r.id}`} name={r.name} detail={`${capital(r.cuisine)}, ${r.address}`} showPhoto={false} aside={<Rating value={r.rating} />} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {dishes.length > 0 && (
            <section aria-labelledby="dishes">
              <h2 id="dishes" className="mb-3 text-xl font-semibold text-text">Dishes</h2>
              <ul className="panel divide-y divide-border">
                {dishes.map((r) => (
                  <li key={r.id}>
                    <RestaurantRow name={r.name} detail={`${capital(r.cuisine)}, ${r.address}`} showPhoto={false} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
