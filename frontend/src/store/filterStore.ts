import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Pick } from '../types'

export interface Coords {
  lat: number
  lon: number
}

interface FilterState {
  mood: string | null
  budget: number | null
  distanceKm: number | null
  cuisine: string | null
  /** The visitor's position, once they share it. Kept in memory only. */
  coords: Coords | null
  /** Kept so the answer is still there after opening the restaurant and going back. */
  lastPick: Pick | null
  setMood: (mood: string | null) => void
  setBudget: (budget: number | null) => void
  setDistance: (distance: number | null) => void
  setCuisine: (cuisine: string | null) => void
  setCoords: (coords: Coords) => void
  setLastPick: (pick: Pick | null) => void
  reset: () => void
}

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      mood: null,
      budget: null,
      distanceKm: null,
      cuisine: null,
      coords: null,
      lastPick: null,
      setMood: (mood) => set({ mood }),
      setBudget: (budget) => set({ budget }),
      setDistance: (distanceKm) => set({ distanceKm }),
      setCuisine: (cuisine) => set({ cuisine }),
      setCoords: (coords) => set({ coords }),
      setLastPick: (lastPick) => set({ lastPick }),
      reset: () => set({ mood: null, budget: null, distanceKm: null, cuisine: null }),
    }),
    {
      name: 'noidk-pad',
      // The pad remembers its four lines. The position is never stored.
      partialize: ({ mood, budget, distanceKm, cuisine }) => ({ mood, budget, distanceKm, cuisine }),
    },
  ),
)
