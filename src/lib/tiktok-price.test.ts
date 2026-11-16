import { describe, expect, it } from 'vitest'
import { isTiktokAdVisit, pricingForVisit, TIKTOK_AD_PRICE } from './pricing'

const base = { price: 189.9, compareAt: 319.9 }

describe('TikTok ad price', () => {
  it('charges R$ 129,90 to visitors from a TikTok ad link', () => {
    expect(TIKTOK_AD_PRICE).toBe(129.9)
    expect(pricingForVisit(base, isTiktokAdVisit({ ttclid: 'abc' })).price).toBe(129.9)
    expect(pricingForVisit(base, isTiktokAdVisit({ utm_source: 'TikTok' })).price).toBe(129.9)
  })
  it('keeps R$ 189,90 for other sources', () => {
    for (const t of [{}, { utm_source: 'facebook' }, null]) {
      expect(pricingForVisit(base, isTiktokAdVisit(t)).price).toBe(189.9)
    }
  })
})
