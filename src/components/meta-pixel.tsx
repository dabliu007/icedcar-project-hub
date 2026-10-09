import { useLocation } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { META_PIXEL_ID, trackEvent } from '@/lib/meta-pixel'

export function MetaPixel() {
  const pathname = useLocation({ select: (l) => l.pathname })
  const firstRender = useRef(true)

  useEffect(() => {
    const w = window as unknown as { fbq?: unknown }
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
      ;(window as any).fbq('init', META_PIXEL_ID)
      ;(window as any).fbq('track', 'PageView')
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
