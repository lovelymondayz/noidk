import { useState } from 'react'
import { getApi } from '../services/api'
import { useFilterStore } from '../store/filterStore'
import type { Pick } from '../types'
import { FALLBACK } from './useVisitorLocation'

interface PickRequest {
  mood: string | null
  budget: number | null
  distanceKm: number | null
  cuisine: string | null
}

export type PickProblem = 'none' | 'failed'

/** Asks for one restaurant. The answer shows as soon as the API returns it. */
export function usePick() {
  const { coords, lastPick, setLastPick } = useFilterStore()
  const [picking, setPicking] = useState(false)
  const [problem, setProblem] = useState<PickProblem | null>(null)

  const pick = async ({ mood, budget, distanceKm, cuisine }: PickRequest) => {
    setPicking(true)
    setProblem(null)
    setLastPick(null)
    const from = coords ?? FALLBACK
    try {
      // No match comes back as a message without a restaurant.
      const res = await getApi().post<{ data: Pick | { id?: undefined; message: string } }>('/roulette/spin', {
        budget: budget || undefined,
        distanceKm: distanceKm || undefined,
        mood: mood || undefined,
        cuisine: cuisine || undefined,
        latitude: from.lat,
        longitude: from.lon,
      })
      if (res.data.id) setLastPick(res.data)
      else setProblem('none')
    } catch {
      setProblem('failed')
    } finally {
      setPicking(false)
    }
  }

  return { pick, picking, problem, result: lastPick, clear: () => { setLastPick(null); setProblem(null) } }
}
