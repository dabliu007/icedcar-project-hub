import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { GoogleAdsTag } from './google-ads-tag'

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
})