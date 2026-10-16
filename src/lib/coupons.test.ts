import { describe, expect, it } from 'vitest'
import { couponRate } from './coupons'
import { totalDiscount } from './pricing'

describe('cupons', () => {
  it('ALEXANDRE dá 10% (aceita minúsculas e espaços)', () => {
    expect(couponRate(' alexandre ')).toBe(0.1)
    expect(totalDiscount(197, false, couponRate('ALEXANDRE'))).toBe(19.7)
  })
  it('cupom desconhecido não dá desconto', () => {
    expect(couponRate('XYZ')).toBe(0)
  })
})
