export interface Option<T extends string | number> {
  label: string
  value: T
}

/** The API matches these against each restaurant's atmosphere. */
export const MOODS: Option<string>[] = [
  { label: 'Casual', value: 'casual' },
  { label: 'Cozy', value: 'cozy' },
  { label: 'Lively', value: 'lively' },
  { label: 'Upscale', value: 'upscale' },
]

/** Price tiers. The API returns everything up to and including the chosen one. */
export const BUDGETS: Option<number>[] = [
  { label: 'Under Rp50K', value: 1 },
  { label: 'Up to Rp100K', value: 2 },
  { label: 'Up to Rp250K', value: 3 },
  { label: 'Any budget', value: 4 },
]

export const DISTANCES: Option<number>[] = [
  { label: 'Walking, 1 km', value: 1 },
  { label: 'Within 5 km', value: 5 },
  { label: 'Within 10 km', value: 10 },
  { label: 'Up to 50 km', value: 50 },
]

export const CUISINES: Option<string>[] = [
  'american', 'bakery', 'chinese', 'coffee', 'dessert', 'healthy', 'indonesian',
  'italian', 'japanese', 'korean', 'mexican', 'thai', 'western',
].map((value) => ({ value, label: value.charAt(0).toUpperCase() + value.slice(1) }))
