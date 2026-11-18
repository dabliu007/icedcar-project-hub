import { describe, expect, it } from 'vitest'
import { deliveryDate, getShippingOption } from './shipping'

const today = new Date(2026, 10, 3)
describe('data de entrega', () => {
  it('frete grátis chega hoje + 7 dias', () => {
    expect(deliveryDate(getShippingOption('gratis'), 0, today).getDate()).toBe(10)
  })
  it('frete expresso chega hoje + 3 dias', () => {
    expect(deliveryDate(getShippingOption('expresso'), 0, today).getDate()).toBe(6)
  })
})
