import { useLocation } from '@tanstack/react-router'
import { useEffect } from 'react'
import { META_CAPI_PIXEL_ID, META_PIXEL_ID, capiRegionAllowed, initializeIcedcarMetaPixel, trackEvent } from '@/lib/meta-pixel'
import { googleAdsAllowed, initializeAdConsent } from '@/lib/google-ad-consent'

let baseInitialized = false
let legacyCapiInitialized = false

export function MetaPixel() {
  const pathname = useLocation({ select: (l) => l.pathname })
  useEffect(() => {
    let cancelled = false
    const update = async () => {
      await initializeAdConsent()
      if (cancelled || !googleAdsAllowed()) { window.fbq?.('consent', 'revoke'); return }
      const w = window as any
      if (!w.fbq) {
        // eslint-disable-next-line
        ;(function (f: any, b: Document, e: string, v: string) {
          if (f.fbq) return
          const n: any = (f.fbq = function (...args: unknown[]) {
            n.callMethod ? n.callMethod.apply(n, args) : n.queue.push(args)
          })
          if (!f._fbq) f._fbq = n
          n.push = n
          n.loaded = true
          n.version = '2.0'
          // Router changes are reported explicitly with a shared browser/CAPI event ID.
          n.disablePushState = true
          n.queue = []
          const t = b.createElement(e) as HTMLScriptElement
          t.async = true
          t.src = v
          b.head.appendChild(t)
        })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js')
      }
      w.fbq('consent', 'grant')
      if (!baseInitialized) { w.fbq('init', META_PIXEL_ID, {}, { agent: 'lovable' }); baseInitialized = true }
      // O novo pixel (com CAPI) só é iniciado fora das regiões que exigem consentimento.
      if (await capiRegionAllowed()) {
        if (!cancelled && googleAdsAllowed() && !legacyCapiInitialized) { w.fbq('init', META_CAPI_PIXEL_ID, {}, { agent: 'lovable' }); legacyCapiInitialized = true }
      }
      await initializeIcedcarMetaPixel()
      if (!cancelled) trackEvent('PageView')
    }
    // The first consent initialization emits a change; let that single update own PageView.
    let lastPage: string | null = null
    const onChange = () => {
      if (!googleAdsAllowed()) { window.fbq?.('consent', 'revoke'); lastPage = null; return }
      if (lastPage === pathname) return
      lastPage = pathname
      void update()
    }
    window.addEventListener('icecar-ad-consent-change', onChange)
    void initializeAdConsent().then(onChange)
    return () => {
      cancelled = true
      window.removeEventListener('icecar-ad-consent-change', onChange)
    }
  }, [pathname])

  return null
}
