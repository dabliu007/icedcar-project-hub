import { describe, expect, it } from 'vitest'
import { couponDiscount, normalizeCoupon } from './coupons'
describe('cupom NOVEMBRO', () => {
  it('dá 10% sobre o total', () => expect(couponDiscount(397.8, 'novembro')).toBe(39.78))
  it('cupom desconhecido não dá desconto', () => { expect(couponDiscount(100, 'XYZ')).toBe(0); expect(normalizeCoupon('XYZ')).toBeNull() })
})

import { couponDiscount as cd2 } from './coupons'
it('cupom deixa o total em real cheio (178,11 -> 178,00)', () => {
  expect(197.9 - cd2(197.9, 'NOVEMBRO')).toBe(178)
  expect(197 - cd2(197, 'NOVEMBRO')).toBe(177)
})
