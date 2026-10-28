import { expect, it } from 'vitest'
import { isLive, isAbandoned, paymentState } from './admin-rules'
it('excludes a visitor after 90 seconds without activity', () => {
  expect(isLive(new Date(0).toISOString(), 89_999)).toBe(true)
  expect(isLive(new Date(0).toISOString(), 90_000)).toBe(false)
})
it('counts a nonempty unpaid cart after 30 minutes', () => {
  const s = { id: 'one', cart: [{}], last_seen: new Date(0).toISOString() }
  expect(isAbandoned(s, new Set(), 1_800_000)).toBe(true)
  expect(isAbandoned(s, new Set(), 1_799_999)).toBe(false)
  expect(isAbandoned(s, new Set(['one']), 1_800_000)).toBe(false)
  expect(isAbandoned({ ...s, cart: [] }, new Set(), 1_800_000)).toBe(false)
})
it('only marks confirmed payment as paid', () => {
  expect(paymentState('waiting_payment', false)).toBe('pending')
  expect(paymentState('expired', false)).toBe('cancelled')
  expect(paymentState('paid', true)).toBe('paid')
})