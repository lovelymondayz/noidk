import { motion } from 'framer-motion'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MOODS, BUDGETS, DISTANCES } from '../lib/options'
import { PriceTier } from '../components/ui/PriceTier'
import { getApi } from '../services/api'

export function DontMakeMeChoose() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [vibe, setVibe] = useState('')
  const [budget, setBudget] = useState(0)
  const [distance, setDistance] = useState(0)
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const steps = [
    { question: "What's the vibe?", subtitle: "Tell us how you're feeling" },
    { question: "How much?", subtitle: "Budget per person" },
    { question: "How far?", subtitle: "Willing to travel" },
  ]

  const handleNext = () => {
    if (step < 2) {
      setStep(step + 1)
    } else {
      handleSubmit()
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const res = await getApi().post<{ data: any }>('/roulette/spin', {
        // /roulette/dont-make-me-choose always returns the same sample restaurant.
        mood: vibe,
        budget,
        distanceKm: distance,
        latitude: -6.2088,
        longitude: 106.8456,
      })
      setResult(res.data.id ? res.data : null)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (result) {
    return (
      <div className="min-h-screen bg-bg pb-24 px-6 pt-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-surface rounded-xl p-6 shadow-md"
        >
          <h2 className="text-2xl font-semibold text-text mb-2">NoIDK Decides:</h2>
          <h1 className="text-3xl font-semibold text-primary-active mb-4">{result.name}</h1>
          <p className="text-text-muted mb-4">{result.cuisine} • <PriceTier level={result.priceRange} /></p>
          
          <div className="border-t border-border pt-4 mb-6">
            <h3 className="text-sm font-semibold text-text-muted mb-3">Why we picked this</h3>
            <div className="space-y-2">
              {result.reasons?.map((reason: string, i: number) => (
                <div key={i} className="flex items-center gap-2 text-text">
                  <span>{reason}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={() => navigate(`/restaurants/${result.id}`)} className="flex-1 py-3 bg-primary text-text rounded-xl font-semibold">View restaurant</button>
            <button onClick={() => { setResult(null); setStep(0) }} className="flex-1 py-3 bg-surface-alt rounded-xl">TRY AGAIN</button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg pb-24 px-6 pt-12">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-semibold text-center text-text mb-2"
      >
        Don't make me choose
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-center text-text-muted mb-8"
      >
        Answer 3 questions. We'll handle the rest.
      </motion.p>

      <div className="mb-6">
        <div className="flex gap-2">
          {[0,1,2].map(i => (
            <div key={i} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-primary' : 'bg-border'}`} />
          ))}
        </div>
      </div>

      <motion.div
        key={step}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-surface rounded-xl p-6 shadow-sm"
      >
        <h2 className="text-2xl font-semibold text-text mb-2">{steps[step].question}</h2>
        <p className="text-text-muted mb-6">{steps[step].subtitle}</p>

        {step === 0 && (
          <div className="grid grid-cols-2 gap-3">
            {MOODS.map(m => (
              <button
                key={m.value}
                onClick={() => setVibe(m.value)}
                className={`p-4 rounded-xl border-2 text-center transition ${vibe === m.value ? 'border-primary bg-primary-subtle' : 'border-border'}`}
              >
                <m.icon size={32} strokeWidth={1.5} className="mx-auto" aria-hidden="true" />
                <p className="text-sm font-medium mt-1">{m.label}</p>
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            {BUDGETS.map(b => (
              <button
                key={b.value}
                onClick={() => setBudget(b.value)}
                className={`w-full p-4 rounded-xl border-2 text-left transition ${budget === b.value ? 'border-primary bg-primary-subtle' : 'border-border'}`}
              >
                <span className="font-semibold">{b.label}</span>
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            {DISTANCES.map(d => (
              <button
                key={d.value}
                onClick={() => setDistance(d.value)}
                className={`w-full p-4 rounded-xl border-2 text-left transition ${distance === d.value ? 'border-primary bg-primary-subtle' : 'border-border'}`}
              >
                <span className="font-semibold">{d.label}</span>
              </button>
            ))}
          </div>
        )}
      </motion.div>

      <motion.button
       
        whileTap={{ scale: 0.98 }}
        onClick={handleNext}
        disabled={loading || (step === 0 && !vibe) || (step === 1 && !budget) || (step === 2 && !distance)}
        className="w-full bg-primary text-text font-semibold text-lg py-4 rounded-full shadow-md mt-6 disabled:opacity-50"
      >
        {loading ? 'Picking…' : step < 2 ? 'Next' : 'Let NoIDK decide'}
      </motion.button>
    </div>
  )
}
