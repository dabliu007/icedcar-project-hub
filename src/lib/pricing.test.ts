import { describe, expect, it } from 'vitest'
import { COMPARE_AT, DISCOUNT_PERCENT, getPricing, PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('current product pricing', () => {
  it('charges R$ 197,00 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(197)
    }
    expect(PRICE).toBe(197)
  })

  it('shows the R$ 399,90 reference price for every origin', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).compareAt).toBe(399.9)
    }
    expect(COMPARE_AT).toBe(399.9)
  })

  it('shows 25% OFF for R$ 299,90 over R$ 399,90', () => {
    expect(Math.round((1 - 299.9 / COMPARE_AT) * 100)).toBe(25)
    expect(DISCOUNT_PERCENT).toBe(Math.round((1 - PRICE / 399.9) * 100))
  })

  it('accepts only R$ 197,00, rejecting the removed exit offer and previous prices', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)].sort((a, b) => a - b)).toEqual([197])
    for (const oldPrice of [199.9, 249.9, 99.9, 89.9, 167, 129.9, 130.9, 279.9, 297, 147.9, 97, 88, 199, 169, 127, 147, 130, 150, 100, 90, 149.9, 139.9]) {
      expect(VALID_PRODUCT_PRICES.includes(oldPrice)).toBe(false)
    }
  })
})

import { KITS, kitTotal, kitUnitPrices, mainUnitPrices, validMainPrices } from './pricing'
import { validateStorePricing } from './pricing-settings'

describe('admin global prices', () => {
  const pricing = { price: 99.9, compareAt: 319.9 }
  it('keeps exact cents entered by the administrator', () => {
    expect(validateStorePricing(pricing)).toEqual({ price: 99.9 })
    expect(kitTotal(2, pricing.price)).toBe(199.8)
  })
  it('charges the full price for every unit, with no exit offer', () => {
    expect(mainUnitPrices(1, pricing)).toEqual([99.9])
    expect(mainUnitPrices(2, pricing)).toEqual([99.9, 99.9])
    expect(validMainPrices(1, pricing)).toEqual([99.9])
    expect(validMainPrices(2, pricing)).toEqual([99.9])
  })
  it('rejects invalid amounts', () => {
    for (const input of [{ price: 0 }, { price: 99.901 }, { price: -1 }, { price: 'abc' }]) expect(() => validateStorePricing(input)).toThrow()
  })
})
describe('unidades à venda', () => {
  it('só a unidade única é oferecida como kit', () => {
    expect(KITS.map((k) => k.units)).toEqual([1])
  })
  it('1 unidade custa R$ 197,00', () => expect(kitTotal(1)).toBe(197))
  it('2 e 3 unidades não têm preço de kit: saem pelo preço cheio', () => {
    expect(kitTotal(2)).toBe(394)
    expect(kitTotal(3)).toBe(591)
  })
  it('preços por unidade somam exatamente o total', () => {
    for (const n of [1, 2, 3]) expect(Math.round(kitUnitPrices(n).reduce((a, b) => a + b, 0) * 100)).toBe(Math.round(kitTotal(n) * 100))
  })
})

describe('preço por unidade no carrinho', () => {
  it('cada cooler sai pelo preço do kit, sem oferta de saída', () => {
    expect(mainUnitPrices(1)).toEqual([197])
    expect(mainUnitPrices(2)).toEqual([197, 197])
    expect(mainUnitPrices(3)).toEqual([197, 197, 197])
  })
  it('o servidor só aceita o preço cheio', () => {
    expect(validMainPrices(1)).toEqual([197])
    expect(validMainPrices(2)).toEqual([197])
    expect(validMainPrices(3)).toEqual([197])
  })
})
