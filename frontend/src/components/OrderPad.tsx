import { BUDGETS, CUISINES, DISTANCES, MOODS } from '../lib/options'
import type { Option } from '../lib/options'
import { useFilterStore } from '../store/filterStore'

interface LineProps<T extends string | number> {
  id: string
  label: string
  options: Option<T>[]
  value: T | null
  onChange: (value: T | null) => void
}

function PadLine<T extends string | number>({ id, label, options, value, onChange }: LineProps<T>) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-dashed border-border-strong">
      <label htmlFor={id} className="shrink-0 text-base text-text">{label}</label>
      <select
        id={id}
        value={value ?? ''}
        onChange={(e) => onChange(options.find((o) => String(o.value) === e.target.value)?.value ?? null)}
        className={`min-h-12 min-w-0 flex-1 cursor-pointer rounded-sm border-0 bg-surface py-2 pl-2 text-right text-base focus:ring-2 focus:ring-inset focus:ring-primary ${
          value === null ? 'text-text-muted' : 'font-semibold text-primary'
        }`}
      >
        <option value="">Any</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

/** The four things that narrow the choice, written like lines on a waiter's pad. */
export function OrderPad() {
  const f = useFilterStore()
  return (
    <div>
      <PadLine id="pad-mood" label="Mood" options={MOODS} value={f.mood} onChange={f.setMood} />
      <PadLine id="pad-cuisine" label="Cuisine" options={CUISINES} value={f.cuisine} onChange={f.setCuisine} />
      <PadLine id="pad-budget" label="Budget per person" options={BUDGETS.slice(0, 3)} value={f.budget} onChange={f.setBudget} />
      <PadLine id="pad-distance" label="Distance" options={DISTANCES} value={f.distanceKm} onChange={f.setDistance} />
    </div>
  )
}
