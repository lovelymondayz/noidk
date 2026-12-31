import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getApi } from '../services/api'
import { Search as SearchIcon, SearchX, Soup, Utensils } from 'lucide-react'
import { EmptyState } from '../components/ui/EmptyState'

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
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    if (query.length >= 2) {
      setLoading(true)
      setSearched(true)
      getApi().get<{ data: { results: SearchResult[] } }>(`/search?q=${encodeURIComponent(query)}`)
        .then(res => setResults(res.data.results || []))
        .catch(() => setResults([]))
        .finally(() => setLoading(false))
    } else {
      setResults([])
      setSearched(false)
    }
  }, [query])

  return (
    <div className="min-h-screen bg-bg pb-24 px-6 pt-12">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-semibold text-text mb-2"
      >
        Search
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-text-muted mb-8"
      >
        Find restaurants, dishes, users, and posts.
      </motion.p>

      <div className="bg-surface rounded-xl p-4 shadow-sm mb-6">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Try 'spicy noodles' or 'date night'"
          className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary-subtle outline-none transition"
        />
      </div>

      {loading && (
        <div className="flex items-center justify-center py-16">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="text-4xl"
          >
            <SearchIcon size={32} strokeWidth={1.5} aria-hidden="true" />
          </motion.div>
        </div>
      )}

      {!loading && query.length < 2 && (
        <EmptyState
          icon={SearchIcon}
          title="Start typing"
          description="Search for restaurants, dishes, cuisines, or users. Try 'sushi' or 'ramen'!"
        />
      )}

      {!loading && query.length >= 2 && results.length === 0 && (
        <EmptyState
          icon={SearchX}
          title={`No results for "${query}"`}
          description="Try a different search term or browse our trending restaurants."
          action={{ label: 'Go Home', onClick: () => window.location.href = '/' }}
        />
      )}

      <div className="space-y-3">
        {results.map(r => (
          <motion.div
            key={r.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface rounded-xl p-4 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{r.type === 'restaurant' ? <Utensils size={24} strokeWidth={1.5} aria-hidden="true" /> : <Soup size={24} strokeWidth={1.5} aria-hidden="true" />}</span>
              <div className="flex-1">
                <h3 className="font-semibold text-text">{r.name}</h3>
                <p className="text-sm text-text-muted">{r.cuisine} • {r.address}</p>
              </div>
              {r.rating > 0 && (
                <div className="flex items-center gap-1">
                  <span className="text-primary-active">⭐</span>
                  <span className="font-semibold text-primary-active">{r.rating}</span>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
