import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { TextField } from '../components/AuthForm'
import { Notice } from '../components/Notice'
import { Photo } from '../components/Photo'
import { RatingInput } from '../components/Rating'
import { getApi } from '../services/api'
import { useSignedIn } from '../store/authStore'

interface Place {
  id: string
  name: string
}

export function PostCreation() {
  const navigate = useNavigate()
  const location = useLocation()
  const signedIn = useSignedIn()
  const [places, setPlaces] = useState<Place[]>([])
  const [restaurantId, setRestaurantId] = useState((location.state as { restaurantId?: string } | null)?.restaurantId ?? '')
  const [content, setContent] = useState('')
  const [rating, setRating] = useState(5)
  const [wouldReturn, setWouldReturn] = useState(true)
  const [favoriteMenu, setFavoriteMenu] = useState('')
  const [tips, setTips] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [images, setImages] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    getApi().get<{ data: { restaurants: Place[] | null } }>('/restaurants')
      .then((res) => setPlaces([...(res.data.restaurants || [])].sort((a, b) => a.name.localeCompare(b.name))))
      .catch(() => setPlaces([]))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setFailed(false)
    try {
      await getApi().post('/posts', { restaurantId, content, rating, wouldReturn, favoriteMenu, tips, tags, images })
      navigate('/discover')
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-3xl font-semibold text-text">Write a review</h1>
      <p className="mb-6 mt-2 text-text-muted">Say what you ordered and whether you'd order it again.</p>

      {!signedIn ? (
        <Notice title="Sign in to write a review" text="You need an account for this. Picking a place works without one.">
          <Link to="/login" className="btn btn-primary">Sign in</Link>
          <Link to="/register" className="btn btn-outline">Create account</Link>
        </Notice>
      ) : (
        <form onSubmit={handleSubmit} className="panel space-y-6 p-4 sm:p-6">
          <div>
            <label htmlFor="restaurant" className="mb-1 block text-sm font-semibold">Restaurant</label>
            <select id="restaurant" value={restaurantId} onChange={(e) => setRestaurantId(e.target.value)} className="field" required>
              <option value="">Choose a restaurant</option>
              {places.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="review" className="mb-1 block text-sm font-semibold">Review</label>
            <textarea id="review" value={content} onChange={(e) => setContent(e.target.value)} rows={4} className="field" required />
          </div>

          <RatingInput name="rating" value={rating} onChange={setRating} />

          <TextField id="dish" label="What you ordered (optional)" value={favoriteMenu} onChange={setFavoriteMenu} />
          <TextField id="tips" label="Tip for the next person (optional)" value={tips} onChange={setTips} placeholder="Come before 7, it fills up" />
          <AddToList id="tag" label="Tags (optional)" addLabel="Add tag" items={tags} onChange={setTags} />
          <AddToList id="photo" label="Photo links (optional)" addLabel="Add photo" type="url" items={images} onChange={setImages} showPhotos />

          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" checked={wouldReturn} onChange={(e) => setWouldReturn(e.target.checked)} className="h-5 w-5 rounded-sm border-border-strong text-primary focus:ring-primary" />
            I'd eat here again
          </label>

          {failed && (
            <p role="alert" className="rounded-md border border-danger bg-danger-subtle px-4 py-3 text-sm text-text">
              Your review wasn't posted. The text is still here, so try again in a moment.
            </p>
          )}
          <button type="submit" disabled={loading} className="btn btn-primary w-full">{loading ? 'Posting…' : 'Post review'}</button>
        </form>
      )}
    </div>
  )
}

interface AddToListProps {
  id: string
  label: string
  addLabel: string
  type?: string
  items: string[]
  onChange: (items: string[]) => void
  showPhotos?: boolean
}

function AddToList({ id, label, addLabel, type = 'text', items, onChange, showPhotos = false }: AddToListProps) {
  const [draft, setDraft] = useState('')

  const add = () => {
    const value = draft.trim()
    if (!value) return
    if (!items.includes(value)) onChange([...items, value])
    setDraft('')
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      <div className="flex gap-2">
        <input
          id={id}
          type={type}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
          className="field min-w-0 flex-1"
        />
        <button type="button" onClick={add} className="btn btn-outline shrink-0">{addLabel}</button>
      </div>
      {items.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {items.map((item) => (
            <li key={item} className="flex max-w-full items-center gap-2 rounded-md bg-primary-subtle pl-3 text-sm font-semibold text-primary">
              {showPhotos && <Photo url={item} width={160} className="h-8 w-8 shrink-0 rounded-sm" />}
              <span className="truncate">{item}</span>
              <button type="button" onClick={() => onChange(items.filter((i) => i !== item))} aria-label={`Remove ${item}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-surface-alt">
                <X size={20} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
