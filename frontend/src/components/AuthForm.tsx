import type { ReactNode } from 'react'
import { Slip } from './Slip'

interface AuthFormProps {
  title: string
  intro: string
  error: string
  loading: boolean
  submitLabel: string
  loadingLabel: string
  onSubmit: (e: React.FormEvent) => void
  children: ReactNode
  footer: ReactNode
}

export function AuthForm({ title, intro, error, loading, submitLabel, loadingLabel, onSubmit, children, footer }: AuthFormProps) {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-semibold text-text">{title}</h1>
      <p className="mb-6 mt-2 text-text-muted">{intro}</p>
      <Slip>
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <p role="alert" className="rounded-md border border-danger bg-danger-subtle px-4 py-3 text-sm text-text">{error}</p>}
          {children}
          <button type="submit" disabled={loading} className="btn btn-primary w-full">{loading ? loadingLabel : submitLabel}</button>
        </form>
      </Slip>
      <div className="mt-6 flex flex-wrap items-center gap-x-1 text-text-muted">{footer}</div>
    </div>
  )
}

interface TextFieldProps {
  id: string
  label: string
  type?: string
  value: string
  onChange: (value: string) => void
  autoComplete?: string
  placeholder?: string
  hint?: string
  minLength?: number
  required?: boolean
}

export function TextField({ id, label, type = 'text', value, onChange, hint, ...rest }: TextFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} className="field" aria-describedby={hint ? `${id}-hint` : undefined} {...rest} />
      {hint && <p id={`${id}-hint`} className="mt-1 text-sm text-text-muted">{hint}</p>}
    </div>
  )
}
