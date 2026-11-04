import { describe, expect, it } from 'vitest'
import { BACK_REDIRECT_PRICE, COMPARE_AT, getPricing, PRICE, VALID_PRODUCT_PRICES } from './pricing'

describe('current product pricing', () => {
  it('charges R$ 199,00 for every origin', () => {
    for (const origin of [undefined, 'tiktok', 'facebook', 'google', 'youtube', 'organic']) {
      expect(getPricing(origin).price).toBe(199)
    }
    expect(PRICE).toBe(199)
  })

  it('offers R$ 127,00 for one unit on the exit offer', () => {
    expect(BACK_REDIRECT_PRICE).toBe(127)
  })

  it('shows the R$ 319,90 reference price for every origin', () => {
    for (const origin of [undefined, 'tiktok']) {
      expect(getPricing(origin).compareAt).toBe(319.9)
    }
    expect(COMPARE_AT).toBe(319.9)
  })

  it('accepts only R$ 199,00 and the R$ 127,00 exit offer, rejecting previous prices', () => {
    expect([...new Set(VALID_PRODUCT_PRICES)].sort()).toEqual([127, 199])
    for (const oldPrice of [249.9, 149.9, 129.9, 319.9, 199.9, 279.9, 297, 197.9, 197, 169, 147]) {
      expect(VALID_PRODUCT_PRICES.includes(oldPrice)).toBe(false)
    }
  })
})

import { KITS, kitTotal, kitUnitPrices, mainUnitPrices, validMainPrices } from './pricing'
describe('unidades à venda', () => {
  it('só a unidade única é oferecida como kit', () => {
    expect(KITS.map((k) => k.units)).toEqual([1])
  })
  it('1 unidade custa R$ 199,00', () => expect(kitTotal(1)).toBe(199))
  it('2 e 3 unidades não têm preço de kit: saem pelo preço cheio', () => {
    expect(kitTotal(2)).toBe(398)
    expect(kitTotal(3)).toBe(597)
  })
  it('preços por unidade somam exatamente o total', () => {
    for (const n of [1, 2, 3]) expect(Math.round(kitUnitPrices(n).reduce((a, b) => a + b, 0) * 100)).toBe(Math.round(kitTotal(n) * 100))
  })
})

describe('preço por unidade no carrinho', () => {
  it('a oferta de R$ 127,00 só vale para 1 cooler', () => {
    expect(mainUnitPrices(1, 127)).toEqual([127])
    expect(mainUnitPrices(2, 127)).toEqual([199, 199])
    expect(mainUnitPrices(3, 127)).toEqual([199, 199, 199])
  })
  it('sem oferta, cada cooler sai pelo preço do kit', () => {
    expect(mainUnitPrices(1, null)).toEqual([199])
    expect(mainUnitPrices(2, null)).toEqual([199, 199])
  })
  it('o servidor só aceita a oferta de saída com 1 unidade', () => {
    expect(validMainPrices(1)).toEqual([199, 127])
    expect(validMainPrices(2)).toEqual([199])
    expect(validMainPrices(3)).toEqual([199])
  })
})
