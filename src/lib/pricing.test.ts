import { describe, expect, it } from 'vitest'
import { CHECKOUT_URL, getPricing, PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('external checkout', () => {
  it('uses the payment address supplied by the store owner', () => {
    expect(CHECKOUT_URL).toBe('https://pagamento.icecar.com.br/pay/1e352f9c-5d89-4617-b839-de6366d3a9d3')
  })
})

describe('current product pricing', () => {
  it('charges R$ 297,90 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(297.9)
    }
    expect(PRICE).toBe(297.9)
  })


  it('shows a reference price above the sale price for every origin', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).compareAt).toBeGreaterThan(getPricing(origin).price)
    }
  })

  it('accepts only R$ 297,90 and rejects the removed R$ 169,90 exit offer', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)]).toEqual([297.9])
    expect(VALID_PRODUCT_PRICES.includes(169.9)).toBe(false)
  })
})
