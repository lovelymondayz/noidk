import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: {
    label: string
    onClick: () => void
  }
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <Icon size={40} strokeWidth={1.5} className="mb-4 text-text-subtle" aria-hidden="true" />
      <h3 className="mb-2 text-xl font-semibold text-text">{title}</h3>
      <p className="mb-6 max-w-xs text-text-muted">{description}</p>
      {action && (
        <button onClick={action.onClick} className="btn-primary">
          {action.label}
        </button>
      )}
    </div>
  )
}
