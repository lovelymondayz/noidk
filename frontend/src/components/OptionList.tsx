import type { Option } from '../lib/options'

interface OptionListProps<T extends string | number> {
  name: string
  legend: string
  options: Option<T>[]
  value: T | null
  onChange: (value: T) => void
}

/** Big tap targets for one answer out of a few. Radio buttons underneath. */
export function OptionList<T extends string | number>({ name, legend, options, value, onChange }: OptionListProps<T>) {
  return (
    <fieldset>
      <legend className="text-2xl font-semibold text-text">{legend}</legend>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-md border px-4 py-2 transition-colors duration-fast focus-within:ring-2 focus-within:ring-primary ${
              value === o.value ? 'border-primary bg-primary-subtle font-semibold text-primary' : 'border-border-strong text-text hover:bg-surface-alt'
            }`}
          >
            <input
              type="radio"
              name={name}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="h-5 w-5 border-border-strong text-primary focus:ring-0 focus:ring-offset-0"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function StepCount({ step, total }: { step: number; total: number }) {
  return (
    <div className="mb-4">
      <p className="text-sm text-text-muted">Question {step + 1} of {total}</p>
      <div className="mt-2 flex gap-2" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-primary' : 'bg-border'}`} />
        ))}
      </div>
    </div>
  )
}
