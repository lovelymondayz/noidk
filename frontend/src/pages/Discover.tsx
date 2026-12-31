import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Notice, Skeleton } from '../components/Notice'
import { Photo } from '../components/Photo'
import { Rating } from '../components/Rating'
import { shortDate } from '../lib/format'
import { getApi } from '../services/api'

interface Post {
  id: string
  content: string
  rating: number | null
  createdAt: string
  favoriteMenu: string | null
  tips?: string | null
  images: string[] | null
  restaurant: {
    id: string
    name: string
  }
}

export function Discover() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  const fetchPosts = async () => {
    setLoading(true)
    try {
      const res = await getApi().get<{ data: { posts: Post[] | null } }>('/posts?limit=20')
      setPosts(res.data.posts || [])
      setFailed(false)
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPosts() }, [])

  return (
    <>
      <h1 className="text-3xl font-semibold text-text">What people ordered</h1>
      <p className="mt-2 text-text-muted">Reviews, newest first. Open the restaurant to see its menu.</p>
      <div className="mb-8 mt-4 flex flex-wrap gap-3">
        <Link to="/search" className="btn btn-outline">Search places</Link>
        <Link to="/post" className="btn btn-outline">Write a review</Link>
      </div>

      {loading ? (
        <Skeleton label="Loading reviews" />
      ) : failed ? (
        <Notice alert title="Couldn't load reviews" text="Check your connection, then try again.">
          <button type="button" onClick={fetchPosts} className="btn btn-primary">Try again</button>
        </Notice>
      ) : posts.length === 0 ? (
        <Notice title="No reviews yet" text="Ate somewhere good? Say what you ordered.">
          <Link to="/post" className="btn btn-primary">Write a review</Link>
        </Notice>
      ) : (
        <ul className="grid gap-x-12 md:grid-cols-2">
          {posts.map((post) => (
            <li key={post.id} className="border-t border-border py-6">
              <article className="flex gap-4">
                <Photo url={post.images?.[0]} width={240} className="h-24 w-24 shrink-0 rounded-md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="min-w-0 text-lg font-semibold leading-6">
                      <Link to={`/restaurants/${post.restaurant.id}`} className="-my-2.5 block break-words py-2.5 text-primary hover:underline">{post.restaurant.name}</Link>
                    </h2>
                    {post.rating ? <Rating value={post.rating} /> : null}
                  </div>
                  <p className="mt-1 break-words text-text">{post.content}</p>
                  {post.favoriteMenu && <p className="mt-2 break-words text-sm text-text-muted">Ordered: {post.favoriteMenu}</p>}
                  {post.tips && <p className="break-words text-sm text-text-muted">Tip: {post.tips}</p>}
                  <p className="mt-2 text-xs text-text-muted">{shortDate(post.createdAt)}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
