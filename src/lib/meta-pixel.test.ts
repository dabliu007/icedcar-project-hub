import { beforeEach, describe, expect, it, vi } from 'vitest'

const permission = vi.hoisted(() => ({ allowed: true }))
vi.mock('./google-ad-consent', () => ({ googleAdsAllowed: () => permission.allowed, initializeAdConsent: async () => null }))
vi.mock('./tiktok', () => ({ trackMappedTikTok: vi.fn() }))

beforeEach(() => {
  vi.resetModules()
  permission.allowed = true
  window.fbq = vi.fn()
  vi.stubGlobal('fetch', vi.fn(async () => new Response('loc=BR\n')))
})

describe('additional Facebook pixel', () => {
  it('initializes 4833457390311467 once without replacing the existing IDs', async () => {
    const pixel = await import('./meta-pixel')
    await pixel.initializeAdditionalMetaPixel()
    await pixel.initializeAdditionalMetaPixel()
    expect(window.fbq).toHaveBeenCalledExactlyOnceWith('init', '4833457390311467', {}, { agent: 'lovable' })
    expect(pixel.META_PIXEL_ID).toBe('2188923898708414')
    expect(pixel.META_CAPI_PIXEL_ID).toBe('1056002727497708')
  })
  it('does not initialize when advertising is refused', async () => {
    permission.allowed = false
    const pixel = await import('./meta-pixel')
    expect(await pixel.initializeAdditionalMetaPixel()).toBe(false)
    expect(window.fbq).not.toHaveBeenCalled()
  })
  it('sends CAPI with the same event ID as the new browser pixel', async () => {
    const pixel = await import('./meta-pixel')
    pixel.trackEvent('InitiateCheckout', { value: 197, currency: 'BRL' }, 'checkout-example')
    await vi.waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/meta-capi', expect.objectContaining({
        body: expect.stringContaining('"event_id":"checkout-example"'),
      }))
      expect(window.fbq).toHaveBeenCalledWith('trackSingle', '4833457390311467', 'InitiateCheckout', { value: 197, currency: 'BRL' }, { eventID: 'checkout-example' })
    })
  })
  it('does not send CAPI when advertising is refused', async () => {
    permission.allowed = false
    const pixel = await import('./meta-pixel')
    pixel.trackEvent('InitiateCheckout', {}, 'refused-example')
    await pixel.capiRegionAllowed()
    expect(fetch).not.toHaveBeenCalledWith('/api/meta-capi', expect.anything())
  })
  it('adds 1716654070024141 only once and shares the browser/server event ID', async () => {
    const pixel = await import('./meta-pixel')
    await pixel.initializeIcedcarMetaPixel()
    await pixel.initializeIcedcarMetaPixel()
    if (!window.fbq) throw new Error('Pixel was not initialized')
    expect(vi.mocked(window.fbq).mock.calls.filter(call => call[0] === 'init' && call[1] === '1716654070024141')).toHaveLength(1)
    pixel.trackEvent('AddToCart', { value: 197, currency: 'BRL' }, 'cart-test')
    await vi.waitFor(() => {
      expect(window.fbq).toHaveBeenCalledWith('trackSingle', '1716654070024141', 'AddToCart', { value: 197, currency: 'BRL' }, { eventID: 'cart-test' })
      expect(fetch).toHaveBeenCalledWith('/api/public/meta-events', expect.objectContaining({ body: expect.stringContaining('"event_id":"cart-test"') }))
    })
  })
  it('does not send new pixel events when advertising is refused', async () => {
    permission.allowed = false
    const pixel = await import('./meta-pixel')
    pixel.trackEvent('Purchase', { order_id: 'ICTEST123', value: 197 })
    await Promise.resolve()
    expect(window.fbq).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalledWith('/api/public/meta-events', expect.anything())
  })
  it('only fires new browser Purchase after the server validates payment', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => url === '/api/public/meta-events' ? Response.json({ verified: true, event_id: 'purchase-ICTEST123', custom_data: { value: 399.99, currency: 'BRL' } }) : new Response('loc=BR\n')))
    const pixel = await import('./meta-pixel')
    pixel.trackEvent('Purchase', { order_id: 'ICTEST123', value: 1 }, 'wrong-id')
    await vi.waitFor(() => expect(window.fbq).toHaveBeenCalledWith('trackSingle', '1716654070024141', 'Purchase', { value: 399.99, currency: 'BRL' }, { eventID: 'purchase-ICTEST123' }))
  })
})