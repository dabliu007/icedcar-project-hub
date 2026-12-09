'use client'

import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { usePricing } from '@/lib/pricing'
import { formatBRL } from './cart-context'

/** Barra fixa do celular: aparece sempre que nenhum botão de compra da página está visível. */
export function MobileStickyCta() {
  const { price, compareAt } = usePricing()
  const [show, setShow] = useState(false)

  useEffect(() => {
    const targets = ['hero-cta', 'kits'].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    if (!targets.length) return
    const visible = new Set<Element>()
    const obs = new IntersectionObserver((entries) => {
      for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)
      setShow(visible.size === 0)
    })
    targets.forEach((t) => obs.observe(t))
    return () => obs.disconnect()
  }, [])

  if (!show) return null
  return (
    <div className="ic-glass fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-white/10 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-white shadow-[0_-10px_30px_rgba(0,0,0,0.25)] animate-in slide-in-from-bottom duration-300 md:hidden">
      <div className="shrink-0 leading-tight">
        <p className="text-[11px] text-white/45 line-through">{formatBRL(compareAt)}</p>
        <p className="font-display text-lg font-extrabold text-white">{formatBRL(price)}</p>
        <p className="text-[10px] text-white/60">frete grátis</p>
      </div>
      <Link
        to="/personalizar"
        className="ic-cta flex h-12 flex-1 items-center justify-center rounded-xl px-4 text-sm font-bold uppercase tracking-wide text-white"
      >
        Personalizar o meu
      </Link>
    </div>
  )
}
