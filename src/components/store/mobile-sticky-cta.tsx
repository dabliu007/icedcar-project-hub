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
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-neutral-200 bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] md:hidden">
      <div className="shrink-0 leading-tight">
        <p className="text-[11px] text-neutral-400 line-through">{formatBRL(compareAt)}</p>
        <p className="text-lg font-extrabold text-ink">{formatBRL(price)}</p>
        <p className="text-[10px] text-neutral-500">no Pix · frete grátis</p>
      </div>
      <Link
        to="/personalizar"
        className="flex h-12 flex-1 items-center justify-center rounded-md bg-cta px-4 text-sm font-bold uppercase tracking-wide text-white"
      >
        Personalizar o meu
      </Link>
    </div>
  )
}
