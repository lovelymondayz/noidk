import { getApi } from './api'

export interface AuthResponse {
  user: {
    id: string
    username: string
    email: string
    avatarUrl?: string
    bio?: string
    level: number
    lifetimeXp: number
    monthlyXp: number
  }
  accessToken: string
  // The API does not issue refresh tokens yet.
  refreshToken?: string
}

/** The API wraps every payload in `data`. */
interface Wrapped<T> {
  data: T
}

export const authService = {
  async register(username: string, email: string, password: string): Promise<AuthResponse> {
    const res = await getApi().post<Wrapped<AuthResponse>>('/auth/register', { username, email, password })
    return res.data
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await getApi().post<Wrapped<AuthResponse>>('/auth/login', { email, password })
    return res.data
  },

  async refresh(refreshToken: string): Promise<{ accessToken: string }> {
    const res = await getApi().post<Wrapped<{ accessToken: string }>>('/auth/refresh', { refreshToken })
    return res.data
  },

  async logout(): Promise<void> {
    return getApi().post<void>('/auth/logout')
  },
}
