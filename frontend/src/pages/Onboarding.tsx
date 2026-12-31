import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CircleCheck, LocateFixed } from 'lucide-react'
import { OptionList, StepCount } from '../components/OptionList'
import { Slip } from '../components/Slip'
import { useVisitorLocation } from '../hooks/useVisitorLocation'
import { BUDGETS, CUISINES } from '../lib/options'
import { useFilterStore } from '../store/filterStore'

const TOTAL = 3
const ANY = { label: 'Anything', value: 'any' }

export function Onboarding() {
  const navigate = useNavigate()
  const { cuisine, budget, setCuisine, setBudget } = useFilterStore()
  const { status, request } = useVisitorLocation()
  const [step, setStep] = useState(0)

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-3xl font-semibold text-text">Set your pad</h1>
      <p className="mb-6 mt-2 text-text-muted">The order pad starts with these choices. You can change them there at any time.</p>

      <Slip>
        <form onSubmit={(e) => { e.preventDefault(); if (step < TOTAL - 1) setStep(step + 1); else navigate('/') }}>
          <StepCount step={step} total={TOTAL} />
          {step === 0 && (
            <OptionList name="cuisine" legend="What do you eat most?" options={[ANY, ...CUISINES]} value={cuisine ?? 'any'} onChange={(v) => setCuisine(v === 'any' ? null : v)} />
          )}
          {step === 1 && (
            <OptionList name="budget" legend="How much per person?" options={BUDGETS} value={budget ?? 4} onChange={(v) => setBudget(v === 4 ? null : v)} />
          )}
          {step === 2 && (
            <div>
              <h2 className="text-2xl font-semibold text-text">Where are you?</h2>
              <p className="mt-2 text-text-muted">With your location, distances count from you. Without it they count from central Jakarta. It is only used to work out distances.</p>
              <div className="mt-4" role="status">
                {status === 'success' ? (
                  <p className="flex items-center gap-2 font-semibold text-text">
                    <CircleCheck size={20} strokeWidth={1.5} aria-hidden="true" />
                    Location found
                  </p>
                ) : (
                  <>
                    <button type="button" onClick={request} disabled={status === 'loading'} className="btn btn-outline">
                      <LocateFixed size={20} strokeWidth={1.5} aria-hidden="true" />
                      {status === 'loading' ? 'Finding you…' : 'Use my location'}
                    </button>
                    {status === 'error' && <p className="mt-3 text-sm text-text">Couldn't get your location. Allow it in your browser, or go on without it.</p>}
                  </>
                )}
              </div>
            </div>
          )}
          <div className="mt-6 flex gap-3">
            {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="btn btn-outline">Back</button>}
            <button type="submit" className="btn btn-primary flex-1">{step < TOTAL - 1 ? 'Next' : 'Open the pad'}</button>
          </div>
        </form>
      </Slip>
    </div>
  )
}
