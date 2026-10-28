import { useEffect } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { useCart } from './cart-context'
import { getStoreSessionId } from '@/lib/store-session'
import { getTracking } from '@/lib/utm'
export function StorePresence() {
  const pathname = useRouterState({ select: s => s.location.pathname })
  const { items, total } = useCart()
  useEffect(() => {
    if (/^\/(admin|auth)/.test(pathname)) return
    const send = () => {
      if (document.visibilityState !== 'visible') return
      void fetch('/api/store-presence', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: getStoreSessionId(), page: pathname, device: matchMedia('(max-width: 767px)').matches ? 'mobile' : 'desktop', tracking: getTracking(), ...(pathname === '/checkout' ? {} : { cart: items.map(({ title, description, price, quantity }) => ({ title, description, price, quantity })), cartTotal: total, step: 0 }) }) }).catch(() => {})
    }
    const timeout = setTimeout(send, 600)
    const interval = setInterval(send, 30_000)
    document.addEventListener('visibilitychange', send)
    return () => { clearTimeout(timeout); clearInterval(interval); document.removeEventListener('visibilitychange', send) }
  }, [pathname, items, total])
  return null
}