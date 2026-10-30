import { describe, expect, it } from 'vitest'
import { CHECKOUT_URL, CHECKOUT_NAVIGATE_EVENT, getCheckoutUrl, requestCheckout } from './checkout'
import { PURCHASE_VIDEO_EVENT } from './purchase-video'

describe('external checkout', () => {
  it('uses the requested payment destination', () => {
    expect(CHECKOUT_URL).toBe('https://pagamento.icecar.com.br/pay/84bbebeb-c8c5-4167-8d64-3a8208ba8289')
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

describe('compra sem vídeo obrigatório', () => {
  it('buy buttons go straight to the checkout, with no video in between', () => {
    const seen: string[] = []
    const onNavigate = () => seen.push(CHECKOUT_NAVIGATE_EVENT)
    const onVideo = () => seen.push(PURCHASE_VIDEO_EVENT)
    window.addEventListener(CHECKOUT_NAVIGATE_EVENT, onNavigate)
    window.addEventListener(PURCHASE_VIDEO_EVENT, onVideo)
    try {
      requestCheckout()
    } finally {
      window.removeEventListener(CHECKOUT_NAVIGATE_EVENT, onNavigate)
      window.removeEventListener(PURCHASE_VIDEO_EVENT, onVideo)
    }
    expect(seen).toEqual([CHECKOUT_NAVIGATE_EVENT])
  })
})