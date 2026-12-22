import { motion } from 'framer-motion'
import { useState } from 'react'
import { Dices, MapPin, PartyPopper } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const STEPS = [
  { title: 'Welcome to NoIDK', subtitle: "Never argue about where to eat again" },
  { title: 'Your Food Preferences', subtitle: 'What cuisines do you love?' },
  { title: 'Budget', subtitle: 'How much do you usually spend?' },
  { title: 'Location', subtitle: 'Where are you eating?' },
  { title: 'Your First Pick', subtitle: "Let NoIDK decide for you!" },
]

const CUISINES = ['Japanese', 'Chinese', 'Italian', 'Mexican', 'Indian', 'Healthy', 'American', 'Coffee']
const BUDGETS = ['Under Rp50K', 'Rp50K–100K', 'Rp100K–250K', 'Anything']

export function Onboarding() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([])
  const [selectedBudget, setSelectedBudget] = useState('')
  const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  const toggleCuisine = (c: string) => {
    setSelectedCuisines(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c])
  }

  const handleNext = () => {
    if (step < STEPS.length - 1) setStep(step + 1)
    else navigate('/')
  }

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('error')
      return
    }

    setLocationStatus('loading')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        // Could save to backend here
        console.log('Location:', position.coords.latitude, position.coords.longitude)
        setLocationStatus('success')
      },
      (error) => {
        console.error('Geolocation error:', error)
        setLocationStatus('error')
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    )
  }

  return (
    <div className="min-h-screen bg-bg px-6 py-12 flex flex-col">
      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
        <div className="mb-6">
          <div className="flex gap-2">
            {STEPS.map((_, i) => (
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
          <h1 className="text-2xl font-semibold text-text mb-2">{STEPS[step].title}</h1>
          <p className="text-text-muted mb-6">{STEPS[step].subtitle}</p>

          {step === 0 && (
            <div className="text-center py-8">
              <Dices size={64} strokeWidth={1.5} className="text-text" aria-hidden="true" />
              <p className="text-text-muted mt-4">Tell us what you like, and we'll pick your next meal.</p>
            </div>
          )}

          {step === 1 && (
            <div className="grid grid-cols-2 gap-3">
              {CUISINES.map(c => (
                <button
                  key={c}
                  onClick={() => toggleCuisine(c)}
                  className={`p-3 rounded-xl border-2 text-sm font-medium transition ${selectedCuisines.includes(c) ? 'border-primary bg-primary-subtle' : 'border-border'}`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              {BUDGETS.map(b => (
                <button
                  key={b}
                  onClick={() => setSelectedBudget(b)}
                  className={`w-full p-4 rounded-xl border-2 text-left transition ${selectedBudget === b ? 'border-primary bg-primary-subtle' : 'border-border'}`}
                >
                  {b}
                </button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="text-center py-8">
              <MapPin size={64} strokeWidth={1.5} className="text-primary-active" aria-hidden="true" />
              <p className="text-text-muted mt-4">Enable location for better recommendations</p>
              {locationStatus === 'success' ? (
                <div className="mt-4 p-3 bg-success-subtle text-text rounded-xl text-sm font-medium">
                  Location enabled
                </div>
              ) : locationStatus === 'error' ? (
                <div className="mt-4">
                  <div className="p-3 bg-danger-subtle text-danger rounded-xl text-sm font-medium mb-3">
                    Could not get location. Please enable location permissions.
                  </div>
                  <button
                    onClick={handleGetLocation}
                    className="px-6 py-3 bg-primary text-text rounded-xl font-semibold"
                  >
                    Try Again
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleGetLocation}
                  disabled={locationStatus === 'loading'}
                  className="mt-4 px-6 py-3 bg-primary text-text rounded-xl font-semibold disabled:opacity-50"
                >
                  {locationStatus === 'loading' ? 'Getting location…' : 'Allow location'}
                </button>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="text-center py-8">
              <PartyPopper size={64} strokeWidth={1.5} className="text-primary-active" aria-hidden="true" />
              <p className="text-text-muted mt-4">You're ready! Let NoIDK pick your first meal.</p>
            </div>
          )}
        </motion.div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleNext}
          className="w-full bg-primary text-text font-semibold text-lg py-4 rounded-full shadow-md mt-6"
        >
          {step < STEPS.length - 1 ? 'Next' : "Let's go"}
        </motion.button>
      </div>
    </div>
  )
}
