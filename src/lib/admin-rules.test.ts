import { expect, it } from 'vitest'
import { isLive, isAbandoned, paymentState } from './admin-rules'
it('excludes a visitor after 45 seconds without activity', () => {
  expect(isLive(new Date(0).toISOString(), 44_999)).toBe(true)
  expect(isLive(new Date(0).toISOString(), 45_000)).toBe(false)
})
it('excludes hidden tabs and invalid future heartbeats', () => {
  expect(isLive(new Date(0).toISOString(), 1000, false)).toBe(false)
  expect(isLive(new Date(2000).toISOString(), 1000)).toBe(false)
})
it('counts a nonempty unpaid cart after 1 minute without activity', () => {
  const s = { id: 'one', cart: [{}], last_seen: new Date(0).toISOString(), customer_name: 'Ana', phone: '11999999999', email: 'a@b.com' }
  expect(isAbandoned(s, new Set(), 60_000)).toBe(true)
  expect(isAbandoned(s, new Set(), 59_999)).toBe(false)
  expect(isAbandoned(s, new Set(['one']), 60_000)).toBe(false)
  expect(isAbandoned({ ...s, cart: [] }, new Set(), 60_000)).toBe(false)
})
it('only marks confirmed payment as paid', () => {
  expect(paymentState('waiting_payment', false)).toBe('pending')
  expect(paymentState('expired', false)).toBe('cancelled')
  expect(paymentState('paid', true)).toBe('paid')
})
it('hides abandoned carts missing name, phone or e-mail', () => {
  const s = { id: 'one', cart: [{}], last_seen: new Date(0).toISOString(), customer_name: 'Ana', phone: '11999999999', email: 'a@b.com' }
  expect(isAbandoned({ ...s, customer_name: '' }, new Set(), 60_000)).toBe(false)
  expect(isAbandoned({ ...s, phone: '' }, new Set(), 60_000)).toBe(false)
  expect(isAbandoned({ ...s, email: '' }, new Set(), 60_000)).toBe(false)
})

import { shippingStatusWithCode } from './admin-rules'
describe('código de rastreio marca o pedido como enviado', () => {
  it('aguardando ou em produção com código vira enviado', () => {
    expect(shippingStatusWithCode('AB123456789BR', 'aguardando')).toBe('enviado')
    expect(shippingStatusWithCode('AB123456789BR', 'producao')).toBe('enviado')
  })
  it('sem código ou etapa posterior fica como está', () => {
    expect(shippingStatusWithCode('', 'aguardando')).toBe('aguardando')
    expect(shippingStatusWithCode('AB123456789BR', 'entregue')).toBe('entregue')
  })
})
