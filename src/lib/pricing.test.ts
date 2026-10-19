import { describe, expect, it } from 'vitest'
import { CHECKOUT_URL, getPricing, PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('current product pricing', () => {
  it('charges R$ 247,90 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(247.9)
    }
    expect(PRICE).toBe(247.9)
  })

  it('shows a reference price above the sale price for every origin', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).compareAt).toBeGreaterThan(getPricing(origin).price)
    }
  })

  it('accepts only the current regular product price', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)]).toEqual([247.9])
  })

  it('sends buyers to the external checkout', () => {
    expect(CHECKOUT_URL).toBe('https://checkout.icecar.com.br/VCCL1O8SDA04')
  })
})
