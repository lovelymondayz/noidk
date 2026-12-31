import type { ReactNode } from 'react'

interface NoticeProps {
  title: string
  text: string
  alert?: boolean
  children?: ReactNode
}

/** Empty and error states: what happened, and the one thing to do next. */
export function Notice({ title, text, alert = false, children }: NoticeProps) {
  return (
    <div role={alert ? 'alert' : undefined} className="panel p-6">
      <h2 className="text-xl font-semibold text-text">{title}</h2>
      <p className="mt-1 text-text-muted">{text}</p>
      {children && <div className="mt-4 flex flex-wrap gap-3">{children}</div>}
    </div>
  )
}

export function Skeleton({ label, rows = 4 }: { label: string; rows?: number }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div className="space-y-3" aria-hidden="true">
        {Array.from({ length: rows }, (_, i) => <div key={i} className="h-16 animate-pulse rounded-lg bg-surface-alt" />)}
      </div>
    </div>
  )
}
