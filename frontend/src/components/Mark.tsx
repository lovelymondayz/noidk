interface MarkProps {
  className?: string
}

/** The logo: a torn-off order slip with the decision ticked. */
export function Mark({ className = 'h-8 w-8' }: MarkProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path fill="currentColor" d="M5 2h22v28l-3.67-3.5L19.67 30 16 26.5 12.33 30l-3.66-3.5L5 30z" />
      <path className="stroke-surface" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="m10 14 4.5 4.5L22 9.5" />
    </svg>
  )
}
