import { useEffect } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { useCart } from './cart-context'
import { getStoreSessionId } from '@/lib/store-session'
import { getTracking } from '@/lib/utm'
import { HEARTBEAT_MS } from '@/lib/admin-rules'
import { sendPresence } from '@/lib/presence-client'
export function StorePresence() {
  const pathname = useRouterState({ select: s => s.location.pathname })
  const { items, total } = useCart()
  useEffect(() => {
    if (/^\/(admin|auth)/.test(pathname) || pathname === '/checkout') return
    const send = (visible = document.visibilityState === 'visible') => {
      void sendPresence({ id: getStoreSessionId(), page: pathname, device: matchMedia('(max-width: 767px)').matches ? 'mobile' : 'desktop', tracking: getTracking(), ...(visible ? { cart: items.map(({ title, description, price, quantity }) => ({ title, description, price, quantity })), cartTotal: total } : {}) }, visible)
    }
    const visibility = () => send()
    const hide = () => send(false)
    const timeout = setTimeout(() => send(), 200)
    const interval = setInterval(() => { if (document.visibilityState === 'visible') send() }, HEARTBEAT_MS)
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', hide)
    return () => { clearTimeout(timeout); clearInterval(interval); document.removeEventListener('visibilitychange', visibility); window.removeEventListener('pagehide', hide) }
  }, [pathname, items, total])
  return null
}