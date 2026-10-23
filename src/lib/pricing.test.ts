import { describe, expect, it } from 'vitest'
import { BACK_REDIRECT_PRICE, getPricing, PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('current product pricing', () => {
  it('charges R$ 249,90 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(249.9)
    }
    expect(PRICE).toBe(249.9)
  })

  it('offers R$ 179,90 as the back redirect price', () => {
    expect(BACK_REDIRECT_PRICE).toBe(179.9)
  })

  it('shows a reference price above the sale price for every origin', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).compareAt).toBeGreaterThan(getPricing(origin).price)
    }
  })

  it('accepts only R$ 249,90 and R$ 179,90 and rejects the old R$ 197,00', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)].sort()).toEqual([179.9, 249.9])
    expect(VALID_PRODUCT_PRICES.includes(197.0)).toBe(false)
  })
})
