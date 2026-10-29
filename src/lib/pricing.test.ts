import { describe, expect, it } from 'vitest'
import { BACK_REDIRECT_PRICE, COMPARE_AT, getPricing, PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('current product pricing', () => {
  it('charges R$ 169,90 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(169.9)
    }
    expect(PRICE).toBe(169.9)
  })

  it('keeps the back redirect price equal to R$ 169,90', () => {
    expect(BACK_REDIRECT_PRICE).toBe(169.9)
  })

  it('shows the R$ 319,90 reference price for every origin', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).compareAt).toBe(319.9)
    }
    expect(COMPARE_AT).toBe(319.9)
  })

  it('accepts only R$ 169,90 and rejects previous prices', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)].sort()).toEqual([169.9])
    for (const oldPrice of [249.9, 149.9, 129.9, 319.9, 197.9, 199.9, 279.9, 297, 197]) {
      expect(VALID_PRODUCT_PRICES.includes(oldPrice)).toBe(false)
    }
  })
})
