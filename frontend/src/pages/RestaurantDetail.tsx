import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CircleCheck } from 'lucide-react'
import { Notice, Skeleton } from '../components/Notice'
import { Photo } from '../components/Photo'
import { Rating, RatingInput } from '../components/Rating'
import { Slip } from '../components/Slip'
import { capital, priceLabel, rupiah } from '../lib/format'
import { getApi } from '../services/api'
import { useSignedIn } from '../store/authStore'

interface MenuItem {
  id: string
  name: string
  description: string | null
  price: number | null
  isPopular: boolean
}

interface Restaurant {
  id: string
  name: string
  description: string | null
  address: string
  cuisine: string
  priceRange: number
  rating: number
  reviewCount: number
  imageUrl: string | null
  atmosphere: string | null
  noiseLevel: string | null
  dateSuitability: boolean
  menuItems: MenuItem[] | null
}

export function RestaurantDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const signedIn = useSignedIn()
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [loading, setLoading] = useState(true)
  const [visitRating, setVisitRating] = useState(5)
  const [wouldReturn, setWouldReturn] = useState(true)
  const [saving, setSaving] = useState(false)
  const [visit, setVisit] = useState<'idle' | 'saved' | 'failed'>('idle')
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const fetchRestaurant = async () => {
      setLoading(true)
      try {
        const res = await getApi().get<{ data: Restaurant }>(`/restaurants/${id}`)
        setRestaurant(res.data)
      } catch {
        setRestaurant(null)
      } finally {
        setLoading(false)
      }
    }
    fetchRestaurant()
  }, [id])

  const handleMarkVisited = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setVisit('idle')
    try {
      await getApi().post(`/restaurants/${id}/visit`, { rating: visitRating, wouldReturn })
      setVisit('saved')
      dialog.current?.close()
    } catch {
      setVisit('failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Skeleton label="Loading the restaurant" />

  if (!restaurant) {
    return (
      <>
        <h1 className="mb-6 text-3xl font-semibold text-text">Restaurant not found</h1>
        <Notice alert title="Nothing at this address" text="The link may be old, or the page couldn't load.">
          <Link to="/" className="btn btn-primary">Back to the pad</Link>
        </Notice>
      </>
    )
  }

  const menu = restaurant.menuItems ?? []
  const facts = [restaurant.atmosphere, restaurant.noiseLevel && `${restaurant.noiseLevel} noise level`, restaurant.dateSuitability && 'good for a date'].filter(Boolean).join(', ')

  return (
    <>
      <button type="button" onClick={() => navigate(-1)} className="btn btn-quiet -ml-3 mb-2">
        <ArrowLeft size={20} strokeWidth={1.5} aria-hidden="true" />
        Back
      </button>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <Photo url={restaurant.imageUrl} width={800} className="h-48 w-full rounded-xl md:h-64" />
          <h1 className="mt-6 break-words text-3xl font-semibold text-text md:text-4xl">{restaurant.name}</h1>
          <p className="mt-2 text-text">{capital(restaurant.cuisine)}, {priceLabel(restaurant.priceRange)} per person</p>
          <p className="mt-2 flex items-center gap-2 text-sm text-text-muted">
            <Rating value={restaurant.rating} />
            {restaurant.reviewCount} reviews
          </p>
          {restaurant.description && <p className="mt-4 text-text">{restaurant.description}</p>}
          {facts && <p className="mt-2 text-text-muted">{capital(facts)}.</p>}
          <p className="mt-2 text-text-muted">{restaurant.address}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            {signedIn ? (
              <button type="button" onClick={() => { setVisit('idle'); dialog.current?.showModal() }} className="btn btn-primary">Mark as visited</button>
            ) : (
              <Link to="/login" className="btn btn-primary">Sign in to mark as visited</Link>
            )}
            <Link to="/post" state={{ restaurantId: restaurant.id }} className="btn btn-outline">Write a review</Link>
          </div>
          <p role="status" className="mt-3 flex items-center gap-2 text-sm text-text">
            {visit === 'saved' && <><CircleCheck size={20} strokeWidth={1.5} aria-hidden="true" />Visit saved.</>}
          </p>
        </div>

        <section aria-labelledby="menu">
          <Slip>
            <h2 id="menu" className="text-xl font-semibold text-text">Menu</h2>
            {menu.length === 0 ? (
              <p className="mt-2 text-text-muted">We don't have the menu of this place yet.</p>
            ) : (
              <ul className="mt-2">
                {menu.map((item) => (
                  <li key={item.id} className="flex items-baseline justify-between gap-4 border-t border-dashed border-border-strong py-3">
                    <div className="min-w-0">
                      <h3 className="break-words font-semibold text-text">
                        {item.name}
                        {item.isPopular && <span className="ml-2 inline-block rounded-sm bg-primary-subtle px-2 text-xs font-semibold leading-5 text-primary">Popular</span>}
                      </h3>
                      {item.description && <p className="break-words text-sm text-text-muted">{item.description}</p>}
                    </div>
                    {item.price ? <p className="shrink-0 font-semibold tabular-nums text-text">{rupiah(item.price)}</p> : null}
                  </li>
                ))}
              </ul>
            )}
          </Slip>
        </section>
      </div>

      <dialog ref={dialog} aria-labelledby="visit-title" className="w-full max-w-sm rounded-xl border border-border bg-surface p-6 text-text shadow-lg backdrop:bg-text/50">
        <form onSubmit={handleMarkVisited} className="space-y-4">
          <h2 id="visit-title" className="text-2xl font-semibold">How was it?</h2>
          <RatingInput name="visit-rating" value={visitRating} onChange={setVisitRating} />
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" checked={wouldReturn} onChange={(e) => setWouldReturn(e.target.checked)} className="h-5 w-5 rounded-sm border-border-strong text-primary focus:ring-primary" />
            I'd eat here again
          </label>
          {visit === 'failed' && (
            <p role="alert" className="rounded-md border border-danger bg-danger-subtle px-4 py-3 text-sm">Your visit wasn't saved. Try again in a moment.</p>
          )}
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="btn btn-primary flex-1">{saving ? 'Saving…' : 'Save visit'}</button>
            <button type="button" onClick={() => dialog.current?.close()} className="btn btn-outline">Cancel</button>
          </div>
        </form>
      </dialog>
    </>
  )
}
