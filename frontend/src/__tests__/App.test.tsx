import { describe, it, expect } from 'vitest'
import html from '../../index.html?raw'
import { cleanReasons, photo, priceLabel } from '../lib/format'
import { CUISINES, MOODS } from '../lib/options'

describe('index.html', () => {
  it('has a title and describes the app', () => {
    expect(html).toContain('<title>NoIDK: decide where to eat</title>')
    expect(html).not.toMatch(/knowledge base/i)
  })
})

describe('cleanReasons', () => {
  const fromApi = ['\u2B50 Highly rated by community', '\u{1F4CD} Very close to you', '\u{1F37D}\uFE0F japanese cuisine']

  it('drops the leading emoji', () => {
    expect(cleanReasons(fromApi, true)).toEqual(['Highly rated by community', 'Very close to you', 'Japanese cuisine'])
  })

  it('says nothing about distance to the visitor without a location', () => {
    expect(cleanReasons(fromApi, false)).toEqual(['Highly rated by community', 'Japanese cuisine'])
  })

  it('accepts a missing list', () => {
    expect(cleanReasons(null, true)).toEqual([])
  })
})

describe('values shared with the API', () => {
  it('uses the atmosphere and cuisine spelling the API stores', () => {
    expect(MOODS.map((m) => m.value)).toEqual(['casual', 'cozy', 'lively', 'upscale'])
    expect(CUISINES.every((c) => c.value === c.value.toLowerCase())).toBe(true)
  })

  it('labels price tiers and resizes photo links', () => {
    expect(priceLabel(1)).toBe('Under Rp50K')
    expect(priceLabel(9)).toBe('Price unknown')
    expect(photo('https://example.com/a?w=800', 160)).toBe('https://example.com/a?w=160')
  })
})
