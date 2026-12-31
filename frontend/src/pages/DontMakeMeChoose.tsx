import { useEffect, useState } from 'react'
import { OptionList, StepCount } from '../components/OptionList'
import { PickSlip, PickTrouble } from '../components/PickSlip'
import { Slip } from '../components/Slip'
import { usePick } from '../hooks/usePick'
import { BUDGETS, DISTANCES, MOODS } from '../lib/options'

export function DontMakeMeChoose() {
  const [step, setStep] = useState(0)
  const [vibe, setVibe] = useState<string | null>(null)
  const [budget, setBudget] = useState<number | null>(null)
  const [distance, setDistance] = useState<number | null>(null)
  const { pick, picking, problem, result, clear } = usePick()

  // Start with the questions, not with an answer from an earlier visit.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { clear() }, [])

  const submit = () => pick({ mood: vibe, budget, distanceKm: distance, cuisine: null })
  const startOver = () => { clear(); setStep(0); setVibe(null); setBudget(null); setDistance(null) }
  const answered = [vibe, budget, distance][step] !== null

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-3xl font-semibold text-text">Don't make me choose</h1>
      <p className="mb-6 mt-2 text-text-muted">Three questions, then one restaurant.</p>

      {result ? (
        <PickSlip result={result} againLabel="Start over" onAgain={startOver} />
      ) : problem ? (
        <PickTrouble problem={problem} onRetry={submit} onLoosen={startOver} loosenLabel="Start over" />
      ) : (
        <Slip>
          <form onSubmit={(e) => { e.preventDefault(); if (step < 2) setStep(step + 1); else submit() }}>
            <StepCount step={step} total={3} />
            {step === 0 && <OptionList name="vibe" legend="What's the mood?" options={MOODS} value={vibe} onChange={setVibe} />}
            {step === 1 && <OptionList name="budget" legend="How much per person?" options={BUDGETS} value={budget} onChange={setBudget} />}
            {step === 2 && <OptionList name="distance" legend="How far will you go?" options={DISTANCES} value={distance} onChange={setDistance} />}
            <div className="mt-6 flex gap-3">
              {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="btn btn-outline">Back</button>}
              <button type="submit" disabled={picking || !answered} className="btn btn-primary flex-1">
                {picking ? 'Picking…' : step < 2 ? 'Next' : 'Pick for me'}
              </button>
            </div>
          </form>
        </Slip>
      )}
    </div>
  )
}
