import { describe, expect, it } from 'vitest'
import { CHECKOUT_URL, getPricing, PRICE, OFFER_PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('external checkout', () => {
  it('uses the payment address supplied by the store owner', () => {
    expect(CHECKOUT_URL).toBe('https://pagamento.icecar.com.br/pay/1e352f9c-5d89-4617-b839-de6366d3a9d3')
  })
})

describe('current product pricing', () => {
  it('charges R$ 199,90 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(199.9)
    }
    expect(PRICE).toBe(199.9)
  })

  it('offers R$ 169,90 on the back redirect, below the sale price', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).offerPrice).toBe(169.9)
      expect(getPricing(origin).offerPrice).toBeLessThan(getPricing(origin).price)
    }
    expect(OFFER_PRICE).toBe(169.9)
  })

  it('shows a reference price above the sale price for every origin', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).compareAt).toBeGreaterThan(getPricing(origin).price)
    }
  })

  it('accepts only the current regular and back-redirect product prices', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)]).toEqual([199.9, 169.9])
  })
})
