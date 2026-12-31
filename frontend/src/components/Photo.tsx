import { useState } from 'react'
import { photo } from '../lib/format'

interface PhotoProps {
  url?: string | null
  width: number
  className: string
}

/** Decorative food photo from the API. Falls back to a plain tile when it can't load. */
export function Photo({ url, width, className }: PhotoProps) {
  const [failed, setFailed] = useState(false)
  if (!url || failed) return <div className={`bg-surface-alt ${className}`} aria-hidden="true" />
  return <img src={photo(url, width)} alt="" loading="lazy" onError={() => setFailed(true)} className={`bg-surface-alt object-cover ${className}`} />
}
