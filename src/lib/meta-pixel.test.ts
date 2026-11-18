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
})