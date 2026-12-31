import { motion } from 'framer-motion'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useFilterStore } from '../store/filterStore'
import { getApi } from '../services/api'
import { MOODS } from '../lib/options'
import { PriceTier } from '../components/ui/PriceTier'
import { Banknote, Dices, MapPin } from 'lucide-react'
import { EmptyState } from '../components/ui/EmptyState'

interface SpinResult {
  name: string
  cuisine: string
  rating: number
  distanceKm: number
  priceRange: number
  reasons: string[]
  address: string
  imageUrl: string
  latitude: number
  longitude: number
  id: string
}

export function Spin() {
  const location = useLocation()
  const navigate = useNavigate()
  const { mood, budget, distanceKm } = useFilterStore()
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState<SpinResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Get location from state or use Jakarta center as fallback
  const loc = location.state as { lat?: number; lon?: number } | null
  const userLat = loc?.lat || -6.2088
  const userLon = loc?.lon || 106.8456

  const handleSpin = async () => {
    setSpinning(true)
    setResult(null)
    setError(null)

    // Simulate spinning animation
    await new Promise(resolve => setTimeout(resolve, 2000))

    try {
      const res = await getApi().post<{ data: SpinResult & { message?: string } }>('/roulette/spin', {
        budget: budget || undefined,
        distanceKm: distanceKm || undefined,
        mood: mood || undefined,
        latitude: userLat,
        longitude: userLon,
      })
      // No match comes back as a message without a restaurant.
      if (!res.data.id) throw new Error(res.data.message || 'Nothing matches these filters.')
      setResult(res.data)
    } catch (err: any) {
      setError(err.message || 'Failed to spin')
    } finally {
      setSpinning(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg pb-24 px-6 pt-12">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-semibold text-center text-text mb-2"
      >
        Roulette
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-center text-text-muted mb-8"
      >
        Let NoIDK decide. No regrets.
      </motion.p>

      {/* Spinning Wheel */}
      <div className="flex flex-col items-center justify-center mb-8">
        <motion.div
          animate={spinning ? { rotate: 360 } : {}}
          transition={spinning ? { duration: 2, ease: 'easeInOut' } : {}}
          className="w-48 h-48 rounded-full bg-primary flex items-center justify-center shadow-md"
        >
          <Dices size={64} strokeWidth={1.5} className="text-text" aria-hidden="true" />
        </motion.div>
      </div>

      {/* Filters Summary */}
      <div className="bg-surface rounded-xl p-4 mb-6 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {mood && (
            <span className="px-3 py-1 bg-primary-subtle text-primary-active rounded-full text-sm font-medium">
              {MOODS.find(m => m.value === mood)?.label}
            </span>
          )}
          {budget && (
            <span className="px-3 py-1 bg-primary-subtle text-primary-active rounded-full text-sm font-medium">
              Budget <PriceTier level={budget} />
            </span>
          )}
          {distanceKm && (
            <span className="px-3 py-1 bg-primary-subtle text-primary-active rounded-full text-sm font-medium">
              Within {distanceKm} km
            </span>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-danger-subtle border border-danger rounded-xl p-4 mb-6 text-center">
          <p className="text-danger">{error}</p>
        </div>
      )}

      {/* Spin Button */}
      {!result && (
        <motion.button
         
          whileTap={{ scale: 0.98 }}
          onClick={handleSpin}
          disabled={spinning}
          className="w-full bg-primary text-text font-semibold text-lg py-4 rounded-full shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {spinning ? 'Picking…' : 'Spin'}
        </motion.button>
      )}

      {/* Result */}
      {result && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-surface rounded-xl p-6 shadow-md"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-semibold text-text">{result.name}</h2>
              <p className="text-text-muted">{result.cuisine}</p>
            </div>
            <div className="flex items-center gap-1 bg-primary-subtle px-3 py-1 rounded-full">
              <span className="text-primary-active">⭐</span>
              <span className="font-semibold text-primary-active">{result.rating}</span>
            </div>
          </div>

          <div className="space-y-2 mb-6">
            <div className="flex items-center gap-2 text-text-muted">
              <MapPin size={20} strokeWidth={1.5} aria-hidden="true" />
              <span>{result.distanceKm.toFixed(1)} km away</span>
            </div>
            <div className="flex items-center gap-2 text-text-muted">
              <Banknote size={20} strokeWidth={1.5} aria-hidden="true" />
              <PriceTier level={result.priceRange} />
            </div>
          </div>

          {/* Reasons */}
          <div className="border-t border-border pt-4">
            <h3 className="text-sm font-semibold text-text-muted mb-3">Why we picked this</h3>
            <div className="space-y-2">
              {result.reasons.map((reason, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-2 text-text"
                >
                  <span>{reason}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={() => navigate(`/restaurants/${result.id}`)}
              className="flex-1 btn-primary"
            >
              View restaurant
            </button>
            <button
              onClick={handleSpin}
              className="flex-1 btn-secondary"
            >
              SPIN AGAIN
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
