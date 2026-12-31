import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import type { PickProblem } from '../hooks/usePick'
import { capital, cleanReasons, priceLabel } from '../lib/format'
import { useFilterStore } from '../store/filterStore'
import type { Pick } from '../types'
import { Printer, Slip, SlipLine } from './Slip'

interface PickSlipProps {
  result: Pick
  againLabel: string
  onAgain: () => void
}

/** The answer. The name is the biggest thing on the slip; the rest says why and where. */
export function PickSlip({ result, againLabel, onAgain }: PickSlipProps) {
  const hasLocation = useFilterStore((s) => s.coords !== null)
  const heading = useRef<HTMLHeadingElement>(null)
  const reasons = cleanReasons(result.reasons, hasLocation)

  // Reading order starts at the answer, also for screen readers.
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [result])

  return (
    <Printer>
      <Slip className="animate-print pt-8">
        <p className="text-sm text-text-muted">Eat at</p>
        <h2 ref={heading} tabIndex={-1} className="mt-1 break-words text-3xl font-semibold text-text focus:outline-none focus-visible:ring-0 sm:text-4xl">
          {result.name}
        </h2>
        <p className="mt-2 break-words text-text-muted">{result.address}</p>

        <dl className="mt-4 border-t border-dashed border-border-strong">
          <SlipLine label="Cuisine">{capital(result.cuisine)}</SlipLine>
          <SlipLine label="Per person">{priceLabel(result.priceRange)}</SlipLine>
          <SlipLine label={hasLocation ? 'From you' : 'From central Jakarta'}>{result.distanceKm.toFixed(1)} km</SlipLine>
          <SlipLine label="Rating">{result.rating} of 5, {result.reviewCount} reviews</SlipLine>
        </dl>

        {reasons.length > 0 && (
          <div className="mt-4">
            <h3 className="text-sm font-semibold text-text">Why this one</h3>
            <ul className="mt-1 text-sm text-text-muted">
              {reasons.map((reason) => <li key={reason}>{reason}</li>)}
            </ul>
          </div>
        )}

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link to={`/restaurants/${result.id}`} className="btn btn-primary">See the menu</Link>
          <button type="button" onClick={onAgain} className="btn btn-outline">{againLabel}</button>
        </div>
      </Slip>
    </Printer>
  )
}

interface PickTroubleProps {
  problem: PickProblem
  onRetry: () => void
  onLoosen: () => void
  loosenLabel: string
}

export function PickTrouble({ problem, onRetry, onLoosen, loosenLabel }: PickTroubleProps) {
  const none = problem === 'none'
  return (
    <div role="alert" className="panel p-6">
      <h2 className="text-xl font-semibold text-text">{none ? 'Nothing matches all of that' : "Couldn't pick a place"}</h2>
      <p className="mt-1 text-text-muted">
        {none ? 'Allow a bigger distance or budget, or drop the mood.' : "The server didn't answer. Check your connection, then try again."}
      </p>
      <button type="button" onClick={none ? onLoosen : onRetry} className="btn btn-primary mt-4">
        {none ? loosenLabel : 'Try again'}
      </button>
    </div>
  )
}
