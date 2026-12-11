import { describe, expect, it } from 'vitest'
import { readVisitFlow, validateFlowPeriod } from './admin-visit-flow'

describe('admin visit flow', () => {
  it('uses Brasília boundaries as UTC instants without changing the selected dates', () => {
    expect(validateFlowPeriod({ from: '2026-12-11T00:00:00-03:00', to: '2026-12-12T00:00:00-03:00' })).toEqual({ from: '2026-12-11T03:00:00.000Z', to: '2026-12-12T03:00:00.000Z' })
  })
  it('rejects reversed or missing dates instead of silently showing zero', () => {
    expect(() => validateFlowPeriod({ from: '2026-12-12', to: '2026-12-11' })).toThrow()
    expect(() => validateFlowPeriod({ from: '', to: '' })).toThrow()
  })
  it('preserves visit counts separately from order counts and unlinked payments', () => {
    const counts = { visits: 3000, personalized: 500, checkout: 200, generated: 90, paid: 40, orders: 100, paidOrders: 45, unlinkedOrders: 3, unlinkedPaidOrders: 2 }
    expect(readVisitFlow(counts)).toEqual(counts)
  })
  it('does not treat failed or incomplete aggregate reads as an empty funnel', () => {
    expect(() => readVisitFlow(null)).toThrow()
    expect(() => readVisitFlow({ visits: 0 })).toThrow()
  })
})