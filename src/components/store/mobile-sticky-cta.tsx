'use client'

import { useEffect, useState } from 'react'
import { formatBRL } from './cart-context'
import { usePricing } from '@/lib/pricing'
import { useOfferActive } from '@/lib/exit-offer'

export function MobileStickyCta() {
  const { price } = usePricing(useOfferActive())
  const [show, setShow] = useState(false)

  useEffect(() => {
    const target = document.getElementById('comprar')
    if (!target) return
    const obs = new IntersectionObserver(([e]) => {
      setShow(!e.isIntersecting && e.boundingClientRect.top < 0)
    })
    obs.observe(target)
    return () => obs.disconnect()
  }, [])

  if (!show) return null
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] md:hidden">
      <a
        href="/personalizar"
        className="flex h-12 w-full items-center justify-between rounded-md bg-cta px-4 text-sm font-bold uppercase tracking-wide text-white"
      >
        <span>Personalizar o meu</span>
        <span className="tabular-nums">{formatBRL(price)}</span>
      </a>
    </div>
  )
}
