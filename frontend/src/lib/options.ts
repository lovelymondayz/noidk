import { Banknote, Bike, Cake, Car, Coffee, Dices, Flame, Footprints, Gem, Globe, Salad, Soup, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface FilterOption<T extends string | number> {
  icon: LucideIcon
  label: string
  value: T
}

export const MOODS: FilterOption<string>[] = [
  { icon: Soup, label: 'Comfort', value: 'comfort' },
  { icon: Zap, label: 'Fast', value: 'fast' },
  { icon: Gem, label: 'Fancy', value: 'fancy' },
  { icon: Flame, label: 'Spicy', value: 'spicy' },
  { icon: Coffee, label: 'Chill', value: 'chill' },
  { icon: Cake, label: 'Dessert', value: 'dessert' },
  { icon: Salad, label: 'Healthy', value: 'healthy' },
  { icon: Dices, label: 'Surprise', value: 'surprise' },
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
