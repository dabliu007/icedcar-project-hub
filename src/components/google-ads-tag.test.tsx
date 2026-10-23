import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { GoogleAdsTag, trackGoogleAdsPurchase } from './google-ads-tag'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  document.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]').forEach((script) => script.remove())
})

describe('Google Ads tags', () => {
  it('configures the new account while preserving the existing account', () => {
    const gtag = vi.fn()
    vi.stubGlobal('gtag', gtag)
    render(<GoogleAdsTag />)
    expect(gtag).toHaveBeenCalledWith('config', 'AW-18476760520')
    expect(gtag).toHaveBeenCalledWith('config', 'AW-18514126903')
    expect(document.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]')).toHaveLength(1)
  })

  it('reports the purchase to both accounts once per transaction', () => {
    const gtag = vi.fn()
    vi.stubGlobal('gtag', gtag)
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
    })
    trackGoogleAdsPurchase(197, 'PED-123')
    expect(gtag).toHaveBeenCalledWith('event', 'conversion', expect.objectContaining({
      send_to: 'AW-18476760520/M-EbCN3hgacdEMj7s-pE',
      value: 197,
      currency: 'BRL',
      transaction_id: 'PED-123',
    }))
    expect(gtag).toHaveBeenCalledWith('event', 'conversion', expect.objectContaining({
      send_to: 'AW-18514126903/IS-FCPSYr50dELfQnPxE',
    }))
  })
})