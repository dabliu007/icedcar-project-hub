const GOOGLE_ADS_ID = 'AW-18514126903'

type GtagFn = (...args: unknown[]) => void

export function GoogleAdsTag() {
  useEffect(() => {
    const w = window as unknown as {
      dataLayer?: unknown[]
      gtag?: GtagFn
    }

    w.dataLayer = w.dataLayer || []
    if (!w.gtag) {
      w.gtag = function gtag(...args: unknown[]) {
        w.dataLayer!.push(args)
      } as GtagFn
    }

    if (!document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}"]`)) {
      const script = document.createElement('script')
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`
      document.head.appendChild(script)
    }

    w.gtag('js', new Date())
    w.gtag('config', GOOGLE_ADS_ID)
  }, [])

  return null
}

import { useEffect } from 'react'
