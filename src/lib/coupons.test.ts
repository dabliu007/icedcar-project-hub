import { describe, expect, it } from 'vitest'
import { couponDiscount, normalizeCoupon } from './coupons'

describe('cupom NATAL', () => {
  it('dá 10% sobre o total', () => expect(couponDiscount(397, 'natal')).toBe(40))
  it('não aceita cupons desconhecidos ou o cupom da campanha anterior', () => {
    expect(couponDiscount(100, 'XYZ')).toBe(0)
    expect(normalizeCoupon('XYZ')).toBeNull()
    expect(normalizeCoupon('NOVEMBRO')).toBeNull()
  })
})

it('cupom deixa o total em real cheio (178,11 -> 178,00)', () => {
  expect(197.9 - couponDiscount(197.9, 'NATAL')).toBe(178)
  expect(197 - couponDiscount(197, 'NATAL')).toBe(177)
})

it('no cooler a R$ 249,90 o cupom fecha em R$ 225,00', () => {
  expect(249.9 - couponDiscount(249.9, 'NATAL')).toBe(225)
  expect(Math.round((249.9 - couponDiscount(249.9, 'NATAL')) * 100) / 100).toBe(225)
})
