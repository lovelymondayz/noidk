import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { OrderPad } from '../components/OrderPad'
import { PickSlip, PickTrouble } from '../components/PickSlip'
import { Printer, Slip } from '../components/Slip'
import { usePick } from '../hooks/usePick'
import { useFilterStore } from '../store/filterStore'

export function Spin() {
  const location = useLocation()
  const navigate = useNavigate()
  const { mood, budget, distanceKm, cuisine, reset } = useFilterStore()
  const { pick, picking, problem, result, clear } = usePick()
  const started = useRef(false)

  const handlePick = () => pick({ mood, budget, distanceKm, cuisine })

  // Coming from the home page means the question is already asked: answer it right away.
  useEffect(() => {
    if (started.current || !(location.state as { auto?: boolean } | null)?.auto) return
    started.current = true
    navigate('/spin', { replace: true, state: null })
    handlePick()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-3xl font-semibold text-text">Your pick</h1>
      <p className="mb-6 mt-2 text-text-muted">Drawn from the best matches for rating, reviews and distance.</p>

      {result ? (
        <PickSlip result={result} againLabel="Pick again" onAgain={handlePick} />
      ) : problem ? (
        <PickTrouble problem={problem} onRetry={handlePick} onLoosen={() => { reset(); clear() }} loosenLabel="Clear the pad" />
      ) : (
        <Printer>
          <Slip className="pt-8">
            <OrderPad />
            <button type="button" onClick={handlePick} disabled={picking} className="btn btn-primary mt-6 w-full">
              {picking ? 'Picking…' : 'Pick for me'}
            </button>
          </Slip>
        </Printer>
      )}
      {result && (
        <button type="button" onClick={clear} className="btn btn-quiet mt-4">Change mood, budget or distance</button>
      )}
      <p role="status" className="sr-only">{picking ? 'Picking a place' : result ? `Eat at ${result.name}` : ''}</p>
    </div>
  )
}
