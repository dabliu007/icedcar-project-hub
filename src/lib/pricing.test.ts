import { describe, expect, it } from 'vitest'
import { getPricing, PRICE, OFFER_PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('current product pricing', () => {
  it('charges R$ 147,90 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(147.9)
    }
    expect(PRICE).toBe(147.9)
  })

  it('offers R$ 119,90 on exit for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).offerPrice).toBe(119.9)
    }
    expect(OFFER_PRICE).toBe(119.9)
  })

  it('accepts only the current regular and exit-offer product prices', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)].sort((a, b) => a - b)).toEqual([119.9, 147.9])
  })
})