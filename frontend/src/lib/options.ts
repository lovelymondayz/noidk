import { Banknote, Bike, Car, Coffee, Flame, Footprints, Gem, Globe, Soup } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface FilterOption<T extends string | number> {
  icon: LucideIcon
  label: string
  value: T
}

export const MOODS: FilterOption<string>[] = [
  // The API matches these against each restaurant's atmosphere.
  { icon: Soup, label: 'Casual', value: 'casual' },
  { icon: Coffee, label: 'Cozy', value: 'cozy' },
  { icon: Flame, label: 'Lively', value: 'lively' },
  { icon: Gem, label: 'Upscale', value: 'upscale' },
]

export const BUDGETS: FilterOption<number>[] = [
  { icon: Banknote, label: 'Under Rp50K', value: 1 },
  { icon: Banknote, label: 'Rp50K–100K', value: 2 },
  { icon: Banknote, label: 'Rp100K–250K', value: 3 },
  { icon: Banknote, label: 'Anything', value: 4 },
]

export const DISTANCES: FilterOption<number>[] = [
  { icon: Footprints, label: 'Walking', value: 1 },
  { icon: Bike, label: 'Under 5 km', value: 5 },
  { icon: Car, label: 'Under 10 km', value: 10 },
  { icon: Globe, label: 'Anywhere', value: 50 },
]
