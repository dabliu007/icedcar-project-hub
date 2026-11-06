import { describe, expect, it } from 'vitest'
import { BACK_REDIRECT_PRICE, COMPARE_AT, DISCOUNT_PERCENT, getPricing, PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('current product pricing', () => {
  it('charges R$ 197,00 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(197)
    }
    expect(PRICE).toBe(197)
  })

  it('offers R$ 167,00 for one unit on the exit offer', () => {
    expect(BACK_REDIRECT_PRICE).toBe(167)
  })

  it('shows the R$ 319,90 reference price for every origin', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).compareAt).toBe(319.9)
    }
    expect(COMPARE_AT).toBe(319.9)
  })

  it('shows 38% OFF, the real discount of R$ 197,00 over R$ 319,90', () => {
    expect(DISCOUNT_PERCENT).toBe(38)
  })

  it('accepts only R$ 197,00 and the R$ 167,00 exit offer, rejecting previous prices', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)].sort((a, b) => a - b)).toEqual([167, 197])
    for (const oldPrice of [249.9, 149.9, 129.9, 319.9, 130.9, 279.9, 297, 147.9, 97, 88, 199, 169, 127, 147, 130, 99.9, 89.9, 150, 100, 90]) {
      expect(VALID_PRODUCT_PRICES.includes(oldPrice)).toBe(false)
    }
  })
})

import { KITS, kitTotal, kitUnitPrices, mainUnitPrices, validMainPrices } from './pricing'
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
  it('a oferta de R$ 167,00 só vale para 1 cooler e nunca acima do preço cheio', () => {
    expect(mainUnitPrices(1, 167)).toEqual([167])
    expect(mainUnitPrices(2, 167)).toEqual([197, 197])
    expect(mainUnitPrices(3, 167)).toEqual([197, 197, 197])
  })
  it('sem oferta, cada cooler sai pelo preço do kit', () => {
    expect(mainUnitPrices(1, null)).toEqual([197])
    expect(mainUnitPrices(2, null)).toEqual([197, 197])
  })
  it('o servidor só aceita a oferta de saída com 1 unidade', () => {
    expect(validMainPrices(1)).toEqual([197, 167])
    expect(validMainPrices(2)).toEqual([197])
    expect(validMainPrices(3)).toEqual([197])
  })
})
