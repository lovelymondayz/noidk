export const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`

export const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const PRICES = ['Price unknown', 'Under Rp50K', 'Rp50K to 100K', 'Rp100K to 250K', 'Rp250K and up']
export const priceLabel = (tier: number) => PRICES[tier] ?? PRICES[0]

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

/** Ask the image host for a size that fits; the API stores 800px links. */
export const photo = (url: string, width: number) => url.replace(/([?&]w=)\d+/, `$1${width}`)

/**
 * The API starts each reason with an emoji and talks about distance even when it only
 * had our fallback location. Drop both, so the slip only says what is true.
 */
export function cleanReasons(reasons: string[] | null | undefined, hasLocation: boolean): string[] {
  return (reasons ?? [])
    .map((r) => capital(r.replace(/^[^\p{L}\p{N}]+/u, '')))
    .filter((r) => r && (hasLocation || !/close to you|your range/i.test(r)))
}
