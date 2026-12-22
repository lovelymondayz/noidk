import type { FilterOption } from '../../lib/options'

interface ChipGroupProps<T extends string | number> {
  options: FilterOption<T>[]
  selected: T | null
  onSelect: (value: T | null) => void
}

function ChipGroup<T extends string | number>({ options, selected, onSelect }: ChipGroupProps<T>) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(({ icon: Icon, label, value }) => {
        const active = selected === value
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(active ? null : value)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-fast ${
              active
                ? 'border-primary bg-primary text-text'
                : 'border-border bg-surface text-text-muted hover:border-border-strong hover:text-text'
            }`}
          >
            <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
            {label}
          </button>
        )
      })}
    </div>
  )
}

interface MoodFilterProps {
  moods: FilterOption<string>[]
  selected: string | null
  onSelect: (mood: string | null) => void
}

export function MoodFilter({ moods, selected, onSelect }: MoodFilterProps) {
  return <ChipGroup options={moods} selected={selected} onSelect={onSelect} />
}

interface BudgetFilterProps {
  budgets: FilterOption<number>[]
  selected: number | null
  onSelect: (budget: number | null) => void
}

export function BudgetFilter({ budgets, selected, onSelect }: BudgetFilterProps) {
  return <ChipGroup options={budgets} selected={selected} onSelect={onSelect} />
}

interface DistanceFilterProps {
  distances: FilterOption<number>[]
  selected: number | null
  onSelect: (distance: number | null) => void
}

export function DistanceFilter({ distances, selected, onSelect }: DistanceFilterProps) {
  return <ChipGroup options={distances} selected={selected} onSelect={onSelect} />
}
