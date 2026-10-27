import { describe, expect, it } from 'vitest'
import { CHECKOUT_URL, getCheckoutUrl } from './checkout'

describe('external checkout', () => {
  it('uses the requested payment destination', () => {
    expect(CHECKOUT_URL).toBe('https://pagamento.icecar.com.br/pay/152f7235-950f-4676-8d60-c33d7c2b8d6b')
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