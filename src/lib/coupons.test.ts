import { describe, expect, it } from 'vitest'
import { couponDiscount, normalizeCoupon } from './coupons'
describe('cupom NOVEMBRO', () => {
  it('dá 10% sobre o total', () => expect(couponDiscount(397.8, 'novembro')).toBe(39.78))
  it('cupom desconhecido não dá desconto', () => { expect(couponDiscount(100, 'XYZ')).toBe(0); expect(normalizeCoupon('XYZ')).toBeNull() })
})
