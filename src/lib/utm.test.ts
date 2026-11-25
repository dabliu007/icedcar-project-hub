import { beforeEach, describe, expect, it, vi } from 'vitest'
const permission = vi.hoisted(() => ({ allowed:true }))
vi.mock('./google-ad-consent', () => ({ googleAdsAllowed: () => permission.allowed }))

describe('campaign capture', () => {
  it('keeps Google pricing through checkout without retaining denied click identifiers', async () => {
    permission.allowed = false
    const { getTracking } = await import('./utm')
    window.history.replaceState({}, '', '/?gclid=private-click')
    expect(getTracking().price_origin).toBe('google')
    window.history.replaceState({}, '', '/checkout')
    expect(getTracking().price_origin).toBe('google')
    expect(getTracking().gclid).toBeUndefined()
    expect(localStorage.getItem('icedcar-utm')).not.toContain('private-click')
  })
  it('uses the latest campaign price even with older attribution retained', async () => {
    const { getTracking } = await import('./utm')
    const { priceOriginForVisit } = await import('./pricing')
    window.history.replaceState({}, '', '/?utm_source=facebook&fbclid=old')
    getTracking()
    window.history.replaceState({}, '', '/?gclid=new')
    expect(priceOriginForVisit(getTracking())).toBe('google')
    window.history.replaceState({}, '', '/checkout')
    expect(priceOriginForVisit(getTracking())).toBe('google')
  })
  it('does not capture or forward Google click identifiers before permission', async () => {
    permission.allowed = false
    const { captureUtms, getTracking } = await import('./utm')
    window.history.replaceState({}, '', '/?utm_source=google&gclid=blocked&gbraid=blocked&wbraid=blocked')
    captureUtms()
    expect(getTracking().gclid).toBeUndefined()
    expect(getTracking().gbraid).toBeUndefined()
    expect(getTracking().wbraid).toBeUndefined()
    expect(localStorage.getItem('icedcar-utm')).not.toContain('blocked')
  })
  beforeEach(() => {
    vi.resetModules()
    permission.allowed = true
    localStorage.clear()
    window.history.replaceState({}, '', '/')
  })

  it('keeps all five UTMs through navigation and checkout', async () => {
    const { captureUtms, getTracking } = await import('./utm')
    window.history.replaceState({}, '', '/?utm_source=google&utm_medium=cpc&utm_campaign=hilux&utm_term=cooler&utm_content=anuncio&gclid=click-test')
    captureUtms()
    window.history.replaceState({}, '', '/personalizar')
    captureUtms()
    window.history.replaceState({}, '', '/checkout')
    expect(getTracking()).toMatchObject({ utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'hilux', utm_term: 'cooler', utm_content: 'anuncio', gclid: 'click-test', landing_page: '/' })
  })

  it('captures campaigns arriving through client-side navigation', async () => {
    const { captureUtms, getTracking } = await import('./utm')
    captureUtms()
    window.history.replaceState({}, '', '/personalizar?utm_source=facebook&utm_campaign=nova')
    captureUtms()
    window.history.replaceState({}, '', '/checkout')
    expect(getTracking()).toMatchObject({ utm_source: 'facebook', utm_campaign: 'nova' })
  })

  it('does not erase UTMs when only a click ID arrives later', async () => {
    const { captureUtms, getTracking } = await import('./utm')
    window.history.replaceState({}, '', '/?utm_source=google&utm_campaign=hilux')
    captureUtms()
    window.history.replaceState({}, '', '/personalizar?gclid=new-click')
    captureUtms()
    window.history.replaceState({}, '', '/checkout')
    expect(getTracking()).toMatchObject({ utm_source: 'google', utm_campaign: 'hilux', gclid: 'new-click' })
  })

  it('keeps attribution in memory if localStorage is blocked', async () => {
    const { captureUtms, getTracking } = await import('./utm')
    const blocked = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
    window.history.replaceState({}, '', '/?utm_source=google&utm_campaign=hilux')
    captureUtms()
    window.history.replaceState({}, '', '/checkout')
    expect(getTracking()).toMatchObject({ utm_source: 'google', utm_campaign: 'hilux' })
    blocked.mockRestore()
  })

  it('replaces old campaigns without carrying old campaign fields', async () => {
    const { captureUtms, getTracking } = await import('./utm')
    window.history.replaceState({}, '', '/?utm_source=google&utm_term=old&gclid=old')
    captureUtms()
    window.history.replaceState({}, '', '/?utm_source=facebook&utm_campaign=new')
    captureUtms()
    expect(getTracking()).toMatchObject({ utm_source: 'facebook', utm_campaign: 'new' })
    expect(getTracking().utm_term).toBeUndefined()
    expect(getTracking().gclid).toBe('old') // owner rule: a Google click is kept until a new click id arrives
  })
})