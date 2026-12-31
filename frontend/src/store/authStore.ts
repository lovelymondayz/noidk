import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AuthState {
  user: {
    id: string
    username: string
    email: string
    avatarUrl?: string
    bio?: string
    level: number
    lifetimeXp: number
    monthlyXp: number
  } | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  setAuth: (user: AuthState['user'], accessToken: string, refreshToken: string | null) => void
  logout: () => void
  updateUser: (user: Partial<AuthState['user']>) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      setAuth: (user, accessToken, refreshToken) =>
        set({ user, accessToken, refreshToken, isAuthenticated: true }),
      logout: () =>
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false }),
      updateUser: (userData) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null,
        })),
    }),
    {
      name: 'noidk-auth',
    }
  )
)

/** Older sessions can be marked signed in without a user, so check both. */
export const useSignedIn = () => useAuthStore((s) => s.isAuthenticated && !!s.user)
