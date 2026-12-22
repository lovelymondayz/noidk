import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MoodFilter, BudgetFilter, DistanceFilter } from '../components/ui/Filters'
import { useFilterStore } from '../store/filterStore'
import { getApi } from '../services/api'
import { MOODS, BUDGETS, DISTANCES } from '../lib/options'
import { PriceTier } from '../components/ui/PriceTier'
import { Globe, Loader, MapPin, Search, Utensils } from 'lucide-react'
import { EmptyState } from '../components/ui/EmptyState'

interface Restaurant {
  id: string
  name: string
  cuisine: string
  rating: number
  reviewCount: number
  priceRange: number
  address: string
  imageUrl: string
  latitude: number
  longitude: number
  distanceKm?: number
}

export function Home() {
  const navigate = useNavigate()
  const { mood, budget, distanceKm, setMood, setBudget, setDistance } = useFilterStore()
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [loading, setLoading] = useState(true)
  const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null)

  // Request location on mount
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationStatus('error')
      return
    }

    setLocationStatus('loading')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        })
        setLocationStatus('success')
      },
      (error) => {
        console.error('Geolocation error:', error)
        setLocationStatus('error')
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    )
  }, [])

  // Fetch restaurants when location changes or filters change
  useEffect(() => {
    const fetchRestaurants = async () => {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        if (mood) params.set('mood', mood)
        if (budget) params.set('budget', budget.toString())
        if (distanceKm) params.set('dist', distanceKm.toString())
        if (userLocation) {
          params.set('lat', userLocation.lat.toString())
          params.set('lon', userLocation.lon.toString())
        }

        const res = await getApi().get<{ data: { restaurants: Restaurant[] } }>(`/restaurants?${params.toString()}`)
        setRestaurants(res.data.restaurants || [])
      } catch (err) {
        console.error('Failed to fetch restaurants:', err)
        setRestaurants([])
      } finally {
        setLoading(false)
      }
    }
    fetchRestaurants()
  }, [mood, budget, distanceKm, userLocation])

  const handleSpin = () => {
    navigate('/spin', { state: { mood, budget, distanceKm, lat: userLocation?.lat, lon: userLocation?.lon } })
  }

  return (
    <div className="min-h-screen bg-bg pb-24">
      {/* Hero Section */}
      <div className="px-6 pt-12 pb-8 text-center">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-semibold text-text mb-2"
        >
          Where are we eating?
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-lg text-text-muted mb-8"
        >
          Don't think. We'll pick.
        </motion.p>

        {/* Location Status */}
        {locationStatus === 'loading' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="inline-flex items-center gap-2 bg-primary-subtle text-primary-active px-4 py-2 rounded-full text-sm font-medium mb-4"
          >
            <Loader size={16} strokeWidth={1.5} className="animate-spin" aria-hidden="true" />
            <span>Finding your location...</span>
          </motion.div>
        )}
        {locationStatus === 'success' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 bg-success-subtle text-text px-4 py-2 rounded-full text-sm font-medium mb-4"
          >
            <MapPin size={16} strokeWidth={1.5} aria-hidden="true" />
            <span>Showing restaurants near you</span>
          </motion.div>
        )}
        {locationStatus === 'error' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 bg-surface-alt text-text-muted px-4 py-2 rounded-full text-sm font-medium mb-4"
          >
            <Globe size={16} strokeWidth={1.5} aria-hidden="true" />
            <span>Showing all restaurants (location unavailable)</span>
          </motion.div>
        )}

        {/* Contextual Greeting */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-surface rounded-xl p-6 shadow-sm mb-8"
        >
          <p className="text-sm text-text-subtle mb-1">
            {new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening'}
          </p>
          <p className="text-xl font-semibold text-text">
            What are we eating tonight?
          </p>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="px-6 space-y-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-sm font-semibold text-text-muted mb-3">Mood</h3>
          <MoodFilter moods={MOODS} selected={mood} onSelect={setMood} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="text-sm font-semibold text-text-muted mb-3">Budget</h3>
          <BudgetFilter budgets={BUDGETS} selected={budget} onSelect={setBudget} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3 className="text-sm font-semibold text-text-muted mb-3">Distance</h3>
          <DistanceFilter distances={DISTANCES} selected={distanceKm} onSelect={setDistance} />
        </motion.div>
      </div>

      {/* Trending Restaurants */}
      <div className="px-6 mt-8">
        <h3 className="text-sm font-semibold text-text-muted mb-3">Near you</h3>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="text-4xl"
            >
              <Utensils size={32} strokeWidth={1.5} aria-hidden="true" />
            </motion.div>
          </div>
        ) : restaurants.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No restaurants found"
            description="Try adjusting your filters or expanding your distance range."
          />
        ) : (
          <div className="space-y-3">
            {restaurants.slice(0, 5).map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
                className="bg-surface rounded-xl p-4 shadow-sm flex items-center gap-4"
              >
                <div className="w-14 h-14 rounded-lg bg-primary-subtle flex items-center justify-center text-2xl">
                  <Utensils size={32} strokeWidth={1.5} aria-hidden="true" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-text">{r.name}</h4>
                  <p className="text-sm text-text-muted">{r.cuisine} • <PriceTier level={r.priceRange} /></p>
                  {r.distanceKm !== undefined && (
                    <p className="text-xs text-primary-active font-medium">{r.distanceKm} km away</p>
                  )}
                </div>
                <div className="flex items-center gap-1 bg-primary-subtle px-2 py-1 rounded-full">
                  <span className="text-primary-active text-sm">⭐</span>
                  <span className="font-semibold text-primary-active text-sm">{r.rating}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* CTA */}
      <div className="px-6 mt-10">
        <motion.button
         
          whileTap={{ scale: 0.98 }}
          onClick={handleSpin}
          className="w-full bg-primary text-text font-semibold text-lg py-4 rounded-full shadow-md transition-shadow duration-fast"
        >
          Spin for me
        </motion.button>
      </div>
    </div>
  )
}
