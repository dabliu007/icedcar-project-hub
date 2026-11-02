import { describe, expect, it } from 'vitest'
import { BACK_REDIRECT_PRICE, COMPARE_AT, getPricing, PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('current product pricing', () => {
  it('charges R$ 197,90 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(197.9)
    }
    expect(PRICE).toBe(197.9)
  })

  it('offers R$ 169,90 for one unit on the exit offer', () => {
    expect(BACK_REDIRECT_PRICE).toBe(169.9)
  })

  it('shows the R$ 319,90 reference price for every origin', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).compareAt).toBe(319.9)
    }
    expect(COMPARE_AT).toBe(319.9)
  })

  it('accepts only R$ 197,90 and the R$ 169,90 exit offer, rejecting previous prices', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)].sort()).toEqual([169.9, 197.9])
    for (const oldPrice of [249.9, 149.9, 129.9, 319.9, 199.9, 279.9, 297, 197]) {
      expect(VALID_PRODUCT_PRICES.includes(oldPrice)).toBe(false)
    }
  })
})

import { kitTotal, kitUnitPrices } from './pricing'
describe('kits de unidades', () => {
  it('1 unidade custa R$ 197,90', () => expect(kitTotal(1)).toBe(197.9))
  it('2 unidades custam R$ 369,90', () => expect(kitTotal(2)).toBe(369.9))
  it('3 unidades custam R$ 529,90', () => expect(kitTotal(3)).toBe(529.9))
  it('preços por unidade somam exatamente o kit', () => {
    for (const n of [1, 2, 3]) expect(Math.round(kitUnitPrices(n).reduce((a, b) => a + b, 0) * 100)).toBe(Math.round(kitTotal(n) * 100))
  })
})
