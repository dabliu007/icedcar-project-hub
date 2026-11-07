import { describe, expect, it } from 'vitest'
import { BACK_REDIRECT_PRICE, COMPARE_AT, DISCOUNT_PERCENT, getPricing, PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('current product pricing', () => {
  it('charges R$ 249,90 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(249.9)
    }
    expect(PRICE).toBe(249.9)
  })

  it('offers R$ 199,90 for one unit on the exit offer', () => {
    expect(BACK_REDIRECT_PRICE).toBe(199.9)
  })

  it('shows the R$ 319,90 reference price for every origin', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).compareAt).toBe(319.9)
    }
    expect(COMPARE_AT).toBe(319.9)
  })

  it('shows 22% OFF, the real discount of R$ 249,90 over R$ 319,90', () => {
    expect(DISCOUNT_PERCENT).toBe(22)
  })

  it('accepts only R$ 249,90 and the R$ 199,90 exit offer, rejecting previous prices', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)].sort((a, b) => a - b)).toEqual([199.9, 249.9])
    for (const oldPrice of [99.9, 89.9, 197, 167, 129.9, 319.9, 130.9, 279.9, 297, 147.9, 97, 88, 199, 169, 127, 147, 130, 150, 100, 90, 149.9, 139.9]) {
      expect(VALID_PRODUCT_PRICES.includes(oldPrice)).toBe(false)
    }
  })
})

import { KITS, kitTotal, kitUnitPrices, mainUnitPrices, validMainPrices } from './pricing'
import { validateStorePricing } from './pricing-settings'

describe('admin global prices', () => {
  const pricing = { price: 99.9, exitPrice: 89.9, compareAt: 319.9 }
  it('keeps exact cents entered by the administrator', () => {
    expect(validateStorePricing(pricing)).toEqual({ price: 99.9, exitPrice: 89.9 })
    expect(kitTotal(2, pricing.price)).toBe(199.8)
  })
  it('recalculates old cart offers using the current exit price', () => {
    expect(mainUnitPrices(1, 199.9, pricing)).toEqual([89.9])
    expect(mainUnitPrices(2, 199.9, pricing)).toEqual([99.9, 99.9])
    expect(validMainPrices(1, pricing)).toEqual([99.9, 89.9])
    expect(validMainPrices(2, pricing)).toEqual([99.9])
  })
  it('rejects invalid amounts and an exit price not below the full price', () => {
    for (const input of [{ price: 0, exitPrice: 1 }, { price: 99.901, exitPrice: 89.9 }, { price: 99.9, exitPrice: 99.9 }, { price: 99.9, exitPrice: -1 }]) expect(() => validateStorePricing(input)).toThrow()
  })
})
describe('unidades à venda', () => {
  it('só a unidade única é oferecida como kit', () => {
    expect(KITS.map((k) => k.units)).toEqual([1])
  })
  it('1 unidade custa R$ 249,90', () => expect(kitTotal(1)).toBe(249.9))
  it('2 e 3 unidades não têm preço de kit: saem pelo preço cheio', () => {
    expect(kitTotal(2)).toBe(499.8)
    expect(kitTotal(3)).toBe(749.7)
  })
  it('preços por unidade somam exatamente o total', () => {
    for (const n of [1, 2, 3]) expect(Math.round(kitUnitPrices(n).reduce((a, b) => a + b, 0) * 100)).toBe(Math.round(kitTotal(n) * 100))
  })
})

describe('preço por unidade no carrinho', () => {
  it('a oferta de R$ 199,90 só vale para 1 cooler e nunca acima do preço cheio', () => {
    expect(mainUnitPrices(1, 199.9)).toEqual([199.9])
    expect(mainUnitPrices(2, 199.9)).toEqual([249.9, 249.9])
    expect(mainUnitPrices(3, 199.9)).toEqual([249.9, 249.9, 249.9])
  })
  it('sem oferta, cada cooler sai pelo preço do kit', () => {
    expect(mainUnitPrices(1, null)).toEqual([249.9])
    expect(mainUnitPrices(2, null)).toEqual([249.9, 249.9])
  })
  it('o servidor só aceita a oferta de saída com 1 unidade', () => {
    expect(validMainPrices(1)).toEqual([249.9, 199.9])
    expect(validMainPrices(2)).toEqual([249.9])
    expect(validMainPrices(3)).toEqual([249.9])
  })
})
