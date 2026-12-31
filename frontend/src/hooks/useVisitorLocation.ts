import { useEffect, useState } from 'react'
import { useFilterStore } from '../store/filterStore'

type Status = 'idle' | 'loading' | 'success' | 'error'

/** Central Jakarta, where the listed restaurants are. Used until the visitor shares a position. */
export const FALLBACK = { lat: -6.2088, lon: 106.8456 }

/** Asks for the position on tap, or straight away when the visitor allowed it before. */
export function useVisitorLocation() {
  const { coords, setCoords } = useFilterStore()
  const [status, setStatus] = useState<Status>(coords ? 'success' : 'idle')

  const request = () => {
    if (!navigator.geolocation) {
      setStatus('error')
      return
    }
    setStatus('loading')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({ lat: position.coords.latitude, lon: position.coords.longitude })
        setStatus('success')
      },
      () => setStatus('error'),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
    )
  }

  useEffect(() => {
    if (coords) return
    navigator.permissions?.query({ name: 'geolocation' })
      .then((permission) => { if (permission.state === 'granted') request() })
      .catch(() => {})
    // Once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { status, request }
}
