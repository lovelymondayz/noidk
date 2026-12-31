import type { ReactNode } from 'react'

/** Order slip paper. The app's questions and its answer are both written on one. */
export function Slip({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`slip ${className}`}>{children}</div>
}

/** The printer slot. Whatever slip it holds feeds out from under the bar. */
export function Printer({ children }: { children: ReactNode }) {
  return (
    <div>
      <div className="relative z-10 h-3 rounded-full bg-primary" aria-hidden="true" />
      <div className="-mt-1.5 overflow-hidden px-3">{children}</div>
    </div>
  )
}

/** One line on a slip: what it is on the left, the value on the right. */
export function SlipLine({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-border-strong py-2">
      <dt className="shrink-0 text-sm text-text-muted">{label}</dt>
      <dd className="min-w-0 break-words text-right text-sm font-semibold text-text">{children}</dd>
    </div>
  )
}
