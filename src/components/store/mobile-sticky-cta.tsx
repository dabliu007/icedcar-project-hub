'use client'

import { useEffect, useState } from 'react'
import { formatBRL } from './cart-context'
import { PRICE } from '@/lib/pricing'
import { useOfferPrice } from '@/lib/exit-offer'

/** Discreet mobile buy bar: only when the main button is off-screen and no field is focused. */
export function MobileStickyCta() {
  const [offscreen, setOffscreen] = useState(false)
  const [typing, setTyping] = useState(false)
  const price = useOfferPrice(PRICE)

  useEffect(() => {
    const target = document.getElementById('cta-principal')
    if (!target) return
    const obs = new IntersectionObserver(([e]) => {
      setOffscreen(!e.isIntersecting && e.boundingClientRect.top < 0)
    })
    obs.observe(target)
    const isField = (el: EventTarget | null) =>
      el instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)
    const onIn = (e: FocusEvent) => setTyping(isField(e.target))
    const onOut = () => setTyping(false)
    document.addEventListener('focusin', onIn)
    document.addEventListener('focusout', onOut)
    return () => {
      obs.disconnect()
      document.removeEventListener('focusin', onIn)
      document.removeEventListener('focusout', onOut)
    }
  }, [])

  if (!offscreen || typing) return null
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-neutral-200 bg-white px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden">
      <div className="min-w-0">
        <p className="truncate text-xs text-neutral-500">IcedCar personalizado</p>
        <p className="text-base font-bold tabular-nums text-ink">{formatBRL(price)}</p>
      </div>
      <a
        href="/personalizar"
        className="flex h-11 shrink-0 items-center rounded-lg bg-cta px-5 text-sm font-bold text-white"
      >
        Comprar
      </a>
    </div>
  )
}
