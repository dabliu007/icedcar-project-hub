'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { UNBOXING_PHOTOS } from '@/lib/unboxing-photos'

/** Faixa lateral de fotos de unboxing do cliente, rolável com toque ou pelas setas. */
export function UnboxingCarousel() {
  const trackRef = useRef<HTMLUListElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const sync = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setAtStart(el.scrollLeft <= 4)
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4)
  }, [])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    sync()
    el.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      el.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [sync])

  const nudge = (dir: 1 | -1) => {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 340), behavior: 'smooth' })
  }

  return (
    <section aria-label="Como você vai receber" className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-foreground">Como você vai receber</h2>
          <p className="text-xs text-muted-foreground">Unboxing de clientes recentes.</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => nudge(-1)}
            disabled={atStart}
            aria-label="Ver fotos anteriores"
            className="flex size-8 items-center justify-center rounded-full border border-border bg-checkout-page text-foreground disabled:opacity-40"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => nudge(1)}
            disabled={atEnd}
            aria-label="Ver próximas fotos"
            className="flex size-8 items-center justify-center rounded-full border border-border bg-checkout-page text-foreground disabled:opacity-40"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <ul
        ref={trackRef}
        className="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {UNBOXING_PHOTOS.map((p) => (
          <li key={p.src} className="w-32 shrink-0 snap-start sm:w-40">
            <img
              src={p.src}
              alt={p.alt}
              loading="lazy"
              decoding="async"
              width={540}
              height={540}
              className="aspect-square w-full rounded-lg border border-border object-cover"
            />
            <p className="mt-1.5 text-[11px] font-medium text-muted-foreground">{p.caption}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
