import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AD_NOTICE_VERSION } from './google-ad-consent-shared'

beforeEach(() => { vi.resetModules(); vi.unstubAllGlobals() })
describe('Google advertising choices', () => {
  it('Global Privacy Control overrides acceptance', async () => {
    vi.stubGlobal('navigator', { globalPrivacyControl:true })
    const { googleAdsAllowed } = await import('./google-ad-consent')
    expect(googleAdsAllowed()).toBe(false)
  })
  it('defaults to blocking when the trace is for a different host', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('h=other.example\nloc=BR\n')))
    const { traceAdCountry } = await import('./google-ad-consent')
    expect(await traceAdCountry()).toBe('XX')
  })
  it('caches region resolution for the page visit', async () => {
    const fetcher = vi.fn(async () => new Response(`h=${location.host}\nloc=BR\n`))
    vi.stubGlobal('fetch', fetcher)
    const { traceAdCountry } = await import('./google-ad-consent')
    expect(await traceAdCountry()).toBe('BR')
    expect(await traceAdCountry()).toBe('BR')
    expect(fetcher).toHaveBeenCalledTimes(1)
  })
  it('never treats an unresolved region as permission', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', {status:503})))
    const { initializeAdConsent, googleAdsAllowed } = await import('./google-ad-consent')
    await initializeAdConsent()
    expect(googleAdsAllowed()).toBe(false)
  })
  it('preserves explicit refusal without applying an overseas default', async () => {
    const fetcher = vi.fn(async (url: string) => url === '/cdn-cgi/trace' ? new Response(`h=${location.host}\nloc=BR\n`) : Response.json({allowed:false,explicit:true,country:'BR',notice_version:AD_NOTICE_VERSION}))
    vi.stubGlobal('fetch', fetcher)
    const { initializeAdConsent, googleAdsAllowed } = await import('./google-ad-consent')
    await initializeAdConsent()
    expect(googleAdsAllowed()).toBe(false)
    expect(fetcher).toHaveBeenCalledTimes(3)
  })
  it('preserves refusal when the advertising notice changes', async () => {
    const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
      if (url === '/cdn-cgi/trace') return new Response(`h=${location.host}\nloc=BR\n`)
      return Response.json({ allowed: false, explicit: true, country: 'BR', notice_version: init?.method === 'POST' ? AD_NOTICE_VERSION : 'previous-notice' })
    })
    vi.stubGlobal('fetch', fetcher)
    const { initializeAdConsent, googleAdsAllowed } = await import('./google-ad-consent')
    await initializeAdConsent()
    expect(googleAdsAllowed()).toBe(false)
    expect(fetcher).toHaveBeenCalledWith('/api/public/ad-consent', expect.objectContaining({ body: expect.stringContaining('"choice":"reject"') }))
  })
})