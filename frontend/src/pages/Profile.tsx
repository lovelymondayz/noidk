import { motion } from 'framer-motion'
import { useAuthStore } from '../store/authStore'
import { useState, useEffect } from 'react'
import { getApi } from '../services/api'
import { User, Utensils } from 'lucide-react'
import { EmptyState } from '../components/ui/EmptyState'

export function Profile() {
  const { user, isAuthenticated, logout } = useAuthStore()
  const [stats, setStats] = useState<any>(null)
  const [visits, setVisits] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isAuthenticated && user) {
      getApi().get<{ data: { stats: any, visits: any[] } }>(`/users/${user.id}`).then(res => {
        setStats(res.data.stats)
        setVisits(res.data.visits || [])
      }).catch(() => {}).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [isAuthenticated, user])

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-bg pb-24 px-6 pt-12">
        <EmptyState
          icon={User}
          title="Not logged in"
          description="Login or create an account to view your profile and food journey."
          action={{ label: 'Login', onClick: () => window.location.href = '/login' }}
        />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg pb-24 px-6 pt-12 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="text-4xl"
        >
          <User size={32} strokeWidth={1.5} aria-hidden="true" />
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg pb-24 px-6 pt-12">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-surface rounded-xl p-6 shadow-sm mb-6"
      >
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-primary-subtle flex items-center justify-center text-3xl">
            <User size={32} strokeWidth={1.5} aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-text">@{user.username}</h1>
            <p className="text-text-muted">Food Scout · Level {user.level}</p>
            <p className="text-sm text-primary-active font-medium mt-1">{user.lifetimeXp} XP total</p>
          </div>
        </div>
      </motion.div>

      {stats && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4 mb-6"
        >
          <div className="bg-surface rounded-xl p-4 shadow-sm text-center">
            <span className="text-2xl font-semibold text-primary-active">{stats.totalVisits}</span>
            <p className="text-xs text-text-muted mt-1">Visits</p>
          </div>
          <div className="bg-surface rounded-xl p-4 shadow-sm text-center">
            <span className="text-2xl font-semibold text-primary-active">{stats.cuisinesTried}</span>
            <p className="text-xs text-text-muted mt-1">Cuisines</p>
          </div>
          <div className="bg-surface rounded-xl p-4 shadow-sm text-center">
            <span className="text-2xl font-semibold text-primary-active">{stats.wouldReturnCount}</span>
            <p className="text-xs text-text-muted mt-1">Would Return</p>
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-surface rounded-xl p-6 shadow-sm mb-6"
      >
        <h2 className="text-lg font-semibold text-text mb-4">Recent Eats</h2>
        {visits.length === 0 ? (
          <EmptyState
            icon={Utensils}
            title="No eats yet"
            description="Start exploring and marking restaurants as visited to build your food journey."
            action={{ label: 'Discover Places', onClick: () => window.location.href = '/discover' }}
          />
        ) : (
          <div className="space-y-3">
            {visits.slice(0, 5).map(v => (
              <div key={v.id} className="flex items-center gap-3">
                <Utensils size={20} strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <p className="font-medium text-text">{v.name}</p>
                  <p className="text-sm text-text-muted">{v.cuisine} • {v.visitedAt}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-surface rounded-xl p-6 shadow-sm"
      >
        <button
          onClick={logout}
          className="w-full py-3 bg-danger-subtle text-danger font-semibold rounded-xl hover:bg-danger-subtle transition"
        >
          Logout
        </button>
      </motion.div>
    </div>
  )
}
