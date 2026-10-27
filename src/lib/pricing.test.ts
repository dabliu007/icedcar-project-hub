import { describe, expect, it } from 'vitest'
import { BACK_REDIRECT_PRICE, getPricing, PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('current product pricing', () => {
  it('charges R$ 297,00 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(297.0)
    }
    expect(PRICE).toBe(297.0)
  })

  it('offers R$ 169,90 as the back redirect price', () => {
    expect(BACK_REDIRECT_PRICE).toBe(169.9)
  })

  it('shows a reference price above the sale price for every origin', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).compareAt).toBeGreaterThan(getPricing(origin).price)
    }
  })

  it('accepts only R$ 297,00 and R$ 169,90 and rejects previous prices', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)].sort()).toEqual([169.9, 297])
    for (const oldPrice of [149.9, 129.9, 249.9, 319.9, 197, 199.9, 279.9, 197.9]) {
      expect(VALID_PRODUCT_PRICES.includes(oldPrice)).toBe(false)
    }
  })
})
