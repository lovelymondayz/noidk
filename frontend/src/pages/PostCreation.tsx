import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getApi } from '../services/api'

export function PostCreation() {
  const navigate = useNavigate()
  const [content, setContent] = useState('')
  const [rating, setRating] = useState(5)
  const [wouldReturn, setWouldReturn] = useState(true)
  const [favoriteMenu, setFavoriteMenu] = useState('')
  const [tips, setTips] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [restaurants, setRestaurants] = useState<{ id: string; name: string }[]>([])
  const [restaurantId, setRestaurantId] = useState('')

  useEffect(() => {
    getApi().get<{ data: { restaurants: { id: string; name: string }[] | null } }>('/restaurants')
      .then(res => setRestaurants(res.data.restaurants || []))
      .catch(() => setRestaurants([]))
  }, [])

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()])
      setTagInput('')
    }
  }

  const handleImageAdd = () => {
    const url = prompt('Enter image URL:')
    if (url) setImages([...images, url])
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      await getApi().post('/posts', {
        restaurantId,
        content,
        rating,
        wouldReturn,
        favoriteMenu,
        tips,
        tags,
        images,
      })
      navigate('/')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg pb-24 px-6 pt-12">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-semibold text-text mb-2"
      >
        Share Your Experience
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-text-muted mb-8"
      >
        Tell the community about this place
      </motion.p>

      <div className="bg-surface rounded-xl p-6 shadow-sm space-y-4">
        <div>
          <label htmlFor="post-restaurant" className="block text-sm font-medium text-text mb-1">Restaurant</label>
          <select id="post-restaurant" value={restaurantId} onChange={e => setRestaurantId(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-border">
            <option value="">Choose a restaurant</option>
            {restaurants.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-text mb-1">Review</label>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary-subtle outline-none transition resize-none"
            rows={4}
            placeholder="What did you think?"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text mb-2">Rating</label>
          <div className="flex gap-2">
            {[1,2,3,4,5].map(n => (
              <button
                key={n}
                onClick={() => setRating(n)}
                className={`text-3xl ${n <= rating ? '' : 'opacity-30'}`}
              >
                ⭐
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text mb-1">Favorite Menu</label>
          <input
            type="text"
            value={favoriteMenu}
            onChange={e => setFavoriteMenu(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary-subtle outline-none transition"
            placeholder="What dish did you love?"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text mb-1">Tips</label>
          <input
            type="text"
            value={tips}
            onChange={e => setTips(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary-subtle outline-none transition"
            placeholder="Any pro tips?"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text mb-1">Tags</label>
          <div className="flex gap-2 flex-wrap mb-2">
            {tags.map(tag => (
              <span key={tag} className="px-3 py-1 bg-primary-subtle text-primary-active rounded-full text-sm">
                #{tag}
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addTag()}
              className="flex-1 px-4 py-2 rounded-xl border border-border focus:border-primary outline-none"
              placeholder="Add tag..."
            />
            <button onClick={addTag} className="px-4 py-2 bg-primary-subtle text-primary-active rounded-xl font-medium">Add</button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text mb-1">Photos</label>
          <div className="flex gap-2 flex-wrap mb-2">
            {images.map(img => (
              <img key={img} src={img} alt="" className="w-16 h-16 rounded-lg object-cover" />
            ))}
          </div>
          <button onClick={handleImageAdd} className="px-4 py-2 bg-surface-alt rounded-xl text-sm font-medium">
            + Add Photo URL
          </button>
        </div>

        <label className="flex items-center gap-2 pt-2">
          <input type="checkbox" checked={wouldReturn} onChange={e => setWouldReturn(e.target.checked)} />
          <span className="text-text">Would eat again</span>
        </label>
      </div>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handleSubmit}
        disabled={loading || !content || !restaurantId}
        className="w-full bg-primary text-text font-semibold text-lg py-4 rounded-full shadow-md mt-6 disabled:opacity-50"
      >
        {loading ? 'Posting…' : 'Post review'}
      </motion.button>
    </div>
  )
}
