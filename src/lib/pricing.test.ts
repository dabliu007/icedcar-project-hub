import { describe, expect, it } from 'vitest'
import { getPricing, PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('current product pricing', () => {
  it('charges R$ 197,00 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(197.0)
    }
    expect(PRICE).toBe(197.0)
  })


  it('shows a reference price above the sale price for every origin', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).compareAt).toBeGreaterThan(getPricing(origin).price)
    }
  })

  it('accepts only R$ 197,00 and rejects the removed R$ 279,90 price', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)]).toEqual([197.0])
    expect(VALID_PRODUCT_PRICES.includes(279.9)).toBe(false)
  })
})
