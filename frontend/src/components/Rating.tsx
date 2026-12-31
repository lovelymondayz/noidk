import { Star } from 'lucide-react'

export function Rating({ value }: { value: number }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold tabular-nums text-text">
      <Star size={16} strokeWidth={1.5} className="fill-primary text-primary" aria-hidden="true" />
      {value}
      <span className="sr-only"> out of 5</span>
    </span>
  )
}

interface RatingInputProps {
  value: number
  onChange: (value: number) => void
  name: string
}

/** Five radio buttons drawn as stars, so arrow keys and screen readers work. */
export function RatingInput({ value, onChange, name }: RatingInputProps) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">Rating</legend>
      <div className="-ml-2 mt-1 flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md focus-within:ring-2 focus-within:ring-primary">
            <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} className="sr-only" />
            <span className="sr-only">{n} of 5</span>
            <Star size={28} strokeWidth={1.5} className={n <= value ? 'fill-primary text-primary' : 'text-border-strong'} aria-hidden="true" />
          </label>
        ))}
      </div>
    </fieldset>
  )
}
