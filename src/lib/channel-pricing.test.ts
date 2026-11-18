import { describe, expect, it } from 'vitest'
import { priceOriginForVisit, pricingForVisit, kitTotal } from './pricing'
import { validateStorePricing } from './pricing-settings'

const prices = { price: 197, compareAt: 319.9, googlePrice: 179.9, facebookPrice: 159.9, tiktokPrice: 99.9 }
describe('independent channel prices', () => {
  it('uses the saved Google price for Google ads', () => {
    for (const tracking of [{ gclid: 'click' }, { gbraid: 'click' }, { wbraid: 'click' }, { utm_source: 'google' }, { price_origin: 'google' }]) expect(pricingForVisit(prices, priceOriginForVisit(tracking)).price).toBe(179.9)
  })
  it('uses the saved Facebook price for Facebook and Instagram', () => {
    for (const tracking of [{ fbclid: 'click' }, { utm_source: 'facebook' }, { utm_source: 'instagram' }, { utm_source: 'meta' }]) expect(pricingForVisit(prices, priceOriginForVisit(tracking)).price).toBe(159.9)
  })
  it('uses a changed TikTok price instead of a fixed discount', () => {
    expect(pricingForVisit({ ...prices, tiktokPrice: 129.9 }, priceOriginForVisit({ ttclid: 'click' })).price).toBe(129.9)
    expect(pricingForVisit(prices, priceOriginForVisit({ utm_source: 'TikTok' })).price).toBe(99.9)
  })
  it('keeps organic and unknown sources on the organic price', () => {
    for (const tracking of [null, {}, { referrer: 'https://google.com' }, { utm_source: 'google', utm_medium: 'organic' }, { utm_source: 'newsletter' }]) expect(pricingForVisit(prices, priceOriginForVisit(tracking)).price).toBe(197)
  })
  it('preserves exact cents and per-unit pricing', () => {
    expect(validateStorePricing(prices)).toEqual({ price: 197, googlePrice: 179.9, facebookPrice: 159.9, tiktokPrice: 99.9 })
    expect(kitTotal(3, pricingForVisit(prices, 'facebook').price)).toBe(479.7)
    expect(() => validateStorePricing({ ...prices, facebookPrice: 159.999 })).toThrow()
  })
})