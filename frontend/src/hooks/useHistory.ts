import { useEffect, useState } from 'react'
import { getApi } from '../services/api'
import { useAuthStore } from '../store/authStore'

export interface Visit {
  id: string
  name: string
  cuisine: string
  imageUrl?: string | null
  visitedAt: string
  rating: number | null
  wouldReturn: boolean | null
}

export interface Stats {
  totalVisits: number
  cuisinesTried: number
  wouldReturnCount: number
  level: number
  lifetimeXp: number
}

/** Visits and totals of the signed-in user, for Activity and Profile. */
export function useHistory() {
  const userId = useAuthStore((s) => s.user?.id)
  const [visits, setVisits] = useState<Visit[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(!!userId)
  const [failed, setFailed] = useState(false)

  const load = async () => {
    if (!userId) return
    setLoading(true)
    try {
      const res = await getApi().get<{ data: { visits: Visit[] | null; stats: Stats | null } }>(`/users/${userId}`)
      setVisits(res.data.visits || [])
      setStats(res.data.stats || null)
      setFailed(false)
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [userId])

  return { visits, stats, loading, failed, reload: load }
}
