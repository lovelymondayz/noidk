interface PriceTierProps {
  level: number
}

const LABELS = ['', 'Under Rp50K', 'Rp50K–100K', 'Rp100K–250K', 'Rp250K and up']

/** Four-step price indicator; filled steps show the restaurant's tier. */
export function PriceTier({ level }: PriceTierProps) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={LABELS[level] ?? 'Price unknown'}>
      {[1, 2, 3, 4].map((n) => (
        <span key={n} className={`text-sm font-semibold ${n <= level ? 'text-text' : 'text-border-strong'}`}>
          Rp
        </span>
      ))}
    </span>
  )
}
