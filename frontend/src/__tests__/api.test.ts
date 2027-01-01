import { afterEach, describe, expect, it, vi } from 'vitest'
import { initializeApi } from '../services/api'

const answer = (status: number) =>
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ error: { message: 'no' } }), { status }))

afterEach(() => vi.unstubAllGlobals())

describe('a 401 from the API', () => {
  it('ends the session when the token is refused', async () => {
    answer(401)
    const ended = vi.fn()
    await expect(initializeApi(() => 'old', ended).post('/posts', {})).rejects.toThrow('no')
    expect(ended).toHaveBeenCalledOnce()
  })

  it('leaves the session alone for a wrong password, a visitor and other errors', async () => {
    const ended = vi.fn()
    answer(401)
    await expect(initializeApi(() => 'old', ended).post('/auth/login', {})).rejects.toThrow()
    await expect(initializeApi(() => null, ended).post('/posts', {})).rejects.toThrow()
    answer(500)
    await expect(initializeApi(() => 'old', ended).post('/posts', {})).rejects.toThrow()
    expect(ended).not.toHaveBeenCalled()
  })
})
