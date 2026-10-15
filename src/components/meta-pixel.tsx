import { useLocation } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { META_CAPI_PIXEL_ID, META_PIXEL_ID, capiRegionAllowed, trackEvent } from '@/lib/meta-pixel'

export function MetaPixel() {
  const pathname = useLocation({ select: (l) => l.pathname })
  const firstRender = useRef(true)

  useEffect(() => {
    let cancelled = false
    void (async () => {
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
          n.queue = []
          const t = b.createElement(e) as HTMLScriptElement
          t.async = true
          t.src = v
          b.head.appendChild(t)
        })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js')
        w.fbq('init', META_PIXEL_ID)
      }
      // O novo pixel (com CAPI) só é iniciado fora das regiões que exigem consentimento.
      if (await capiRegionAllowed()) {
        if (!cancelled) w.fbq('init', META_CAPI_PIXEL_ID)
      }
      if (!cancelled) trackEvent('PageView')
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    trackEvent('PageView')
  }, [pathname])

  return null
}
