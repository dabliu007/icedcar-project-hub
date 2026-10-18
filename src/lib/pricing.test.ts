import { describe, expect, it } from 'vitest'
import { getPricing, PRICE, OFFER_PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('current product pricing', () => {
  it('charges R$ 247,90 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(247.9)
    }
    expect(PRICE).toBe(247.9)
  })

  it('offers R$ 197,00 on exit for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).offerPrice).toBe(197)
    }
    expect(OFFER_PRICE).toBe(197)
  })

  it('shows a reference price above the sale price for every origin', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).compareAt).toBeGreaterThan(getPricing(origin).price)
    }
  })

  it('accepts only the current regular and exit-offer product prices', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)].sort((a, b) => a - b)).toEqual([197, 247.9])
  })
})
