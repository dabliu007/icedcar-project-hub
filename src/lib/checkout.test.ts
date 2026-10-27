import { describe, expect, it } from 'vitest'
import { CHECKOUT_URL, getCheckoutUrl } from './checkout'

describe('external checkout', () => {
  it('uses the requested payment destination', () => {
    expect(CHECKOUT_URL).toBe('https://pagamento.icecar.com.br/pay/a68de60f-7601-4fa3-8347-b07638e3340d')
    expect(getCheckoutUrl({})).toBe(CHECKOUT_URL)
  })

  it('preserves campaign attribution without passing unrelated fields', () => {
    const url = new URL(getCheckoutUrl({ utm_source: 'google', utm_campaign: 'cooler', gclid: 'test-click', referrer: 'https://example.com', origem: 'google' }))
    expect(url.searchParams.get('utm_source')).toBe('google')
    expect(url.searchParams.get('utm_campaign')).toBe('cooler')
    expect(url.searchParams.get('gclid')).toBe('test-click')
    expect(url.searchParams.has('referrer')).toBe(false)
    expect(url.searchParams.has('origem')).toBe(false)
  })
})