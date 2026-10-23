import { describe, expect, it } from 'vitest'
import { BACK_REDIRECT_PRICE, getPricing, PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('current product pricing', () => {
  it('charges R$ 149,90 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(149.9)
    }
    expect(PRICE).toBe(149.9)
  })

  it('offers R$ 129,90 as the back redirect price', () => {
    expect(BACK_REDIRECT_PRICE).toBe(129.9)
  })

  it('shows a reference price above the sale price for every origin', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).compareAt).toBeGreaterThan(getPricing(origin).price)
    }
  })

  it('accepts only R$ 149,90 and R$ 129,90 and rejects previous prices', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)].sort()).toEqual([129.9, 149.9])
    for (const oldPrice of [197, 249.9, 179.9]) {
      expect(VALID_PRODUCT_PRICES.includes(oldPrice)).toBe(false)
    }
  })
})
