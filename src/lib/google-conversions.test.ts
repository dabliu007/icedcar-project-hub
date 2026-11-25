import { describe, it, expect } from 'vitest'
import { pickClickId, brasiliaDateTime, clickIsFresh, parseTargets, clickConversion, offlineCsv, nextRetryAt } from './google-conversions'
describe('google conversions', () => {
  it('prefers gclid over gbraid and wbraid', () => expect(pickClickId({ gbraid: 'b', gclid: 'g', wbraid: 'w' })).toEqual({ type: 'gclid', value: 'g' }))
  it('falls back to gbraid then wbraid', () => { expect(pickClickId({ gbraid: 'b', wbraid: 'w' })?.type).toBe('gbraid'); expect(pickClickId({ wbraid: 'w' })?.type).toBe('wbraid') })
  it('returns null without a click id', () => expect(pickClickId({ utm_source: 'google' })).toBeNull())
  it('formats Brasília time', () => expect(brasiliaDateTime('2026-11-25T02:30:05Z')).toBe('2026-11-24 23:30:05-03:00'))
  it('rejects clicks older than 90 days', () => expect(clickIsFresh(new Date(Date.now() - 91 * 86400000).toISOString(), new Date().toISOString())).toBe(false))
  it('accepts recent clicks', () => expect(clickIsFresh(new Date(Date.now() - 5 * 86400000).toISOString(), new Date().toISOString())).toBe(true))
  it('parses three account targets', () => expect(parseTargets('123-456-7890:111, 222:333,444:555')).toEqual([{ customerId: '1234567890', actionId: '111' }, { customerId: '222', actionId: '333' }, { customerId: '444', actionId: '555' }]))
  it('builds one conversion with BRL value and order id', () => {
    const c = clickConversion({ customerId: '1', actionId: '2' }, { order_ref: 'IC1', amount: 197, paid_at: '2026-11-25T12:00:00Z' }, { type: 'gclid', value: 'X' })
    expect(c).toMatchObject({ gclid: 'X', conversionAction: 'customers/1/conversionActions/2', conversionValue: 197, currencyCode: 'BRL', orderId: 'IC1' })
  })
  it('CSV skips unpaid and click-less orders', () => {
    const csv = offlineCsv([{ tracking: { gclid: 'A' }, paid_at: '2026-11-25T12:00:00Z', amount: 197, order_ref: 'P1', status: 'paid' }, { tracking: {}, paid_at: '2026-11-25T12:00:00Z', amount: 1, order_ref: 'P2', status: 'paid' }, { tracking: { gclid: 'B' }, paid_at: null, amount: 1, order_ref: 'P3', status: 'pending' }])
    expect(csv).toContain('P1'); expect(csv).not.toContain('P2'); expect(csv).not.toContain('P3')
  })
  it('backs off 10 then 20 minutes', () => { expect(Date.parse(nextRetryAt(1, 0))).toBe(600000); expect(Date.parse(nextRetryAt(2, 0))).toBe(1200000) })
})
