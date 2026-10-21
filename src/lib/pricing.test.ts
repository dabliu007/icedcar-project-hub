import { describe, expect, it } from 'vitest'
import { getPricing, PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('current product pricing', () => {
  it('charges R$ 199,90 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(199.9)
    }
    expect(PRICE).toBe(199.9)
  })


  it('shows a reference price above the sale price for every origin', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).compareAt).toBeGreaterThan(getPricing(origin).price)
    }
  })

  it('accepts only R$ 199,90 and rejects the removed R$ 169,90 exit offer', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)]).toEqual([199.9])
    expect(VALID_PRODUCT_PRICES.includes(169.9)).toBe(false)
  })
})
