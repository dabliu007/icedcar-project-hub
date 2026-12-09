'use client'

import { useEffect, useRef, useState } from 'react'
import Image from '@/lib/shims/image'
import { BadgeCheck, Star } from 'lucide-react'
import { reviews } from '@/components/store/reviews'
import { cn } from '@/lib/utils'

/** Fotos de clientes primeiro, depois depoimentos só com texto. */
const SLIDES = [...reviews.filter((r) => r.image), ...reviews.filter((r) => !r.image)].slice(0, 10)
const AUTOPLAY_MS = 4000

/**
 * Depoimentos em carrossel compacto: cartões lado a lado que rodam sozinhos e aceitam arrastar.
 * Ocupa pouca altura no celular e para de rodar enquanto o cliente toca ou passa o mouse.
 */
export function CheckoutTestimonials() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  const goTo = (index: number) => {
    const track = trackRef.current
    const card = track?.children[index] as HTMLElement | undefined
    if (track && card) track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' })
  }

  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => goTo((active + 1) % SLIDES.length), AUTOPLAY_MS)
    return () => window.clearInterval(id)
  }, [active, paused])

  const onScroll = () => {
    const track = trackRef.current
    if (!track) return
    const width = (track.children[0] as HTMLElement | undefined)?.offsetWidth ?? 1
    setActive(Math.min(SLIDES.length - 1, Math.round(track.scrollLeft / (width + 12))))
  }

  return (
    <section aria-label="Depoimentos de clientes" aria-roledescription="carrossel" className="min-w-0">
      <div className="mb-2.5 flex items-end justify-between gap-3 px-0.5">
        <div className="min-w-0">
          <h2 className="text-sm font-extrabold text-foreground">Quem comprou, aprovou</h2>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="size-3.5 fill-checkout-star text-checkout-star" aria-hidden="true" />
            <strong className="text-foreground">4,9</strong> de 5 · 661 avaliações
          </p>
        </div>
        <div className="flex shrink-0 gap-1" aria-hidden="true">
          {SLIDES.map((r, i) => (
            <span key={r.name} className={cn('h-1.5 rounded-full transition-all', i === active ? 'w-4 bg-foreground' : 'w-1.5 bg-border')} />
          ))}
        </div>
      </div>
      <div
        ref={trackRef}
        onScroll={onScroll}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => window.setTimeout(() => setPaused(false), 3000)}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth"
      >
        {SLIDES.map((r, i) => (
          <article
            key={r.name}
            aria-roledescription="depoimento"
            aria-label={`${i + 1} de ${SLIDES.length}`}
            className="flex w-[85%] max-w-80 shrink-0 snap-start gap-3 rounded-xl border border-border bg-card p-3"
          >
            {r.image && (
              <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                <Image src={r.image} alt={`Foto enviada por ${r.name}`} fill sizes="80px" className="object-cover" />
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex gap-0.5" aria-label="5 de 5 estrelas">
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star key={s} className="size-3 fill-checkout-star text-checkout-star" aria-hidden="true" />
                ))}
              </div>
              <p className="line-clamp-3 text-xs leading-snug text-foreground">{'“'}{r.text}{'”'}</p>
              <p className="mt-auto truncate text-[11px] font-bold text-foreground">
                {r.name} · <span className="font-normal text-muted-foreground">{r.car}</span>
              </p>
              <span className="flex items-center gap-1 text-[10px] font-semibold text-success">
                <BadgeCheck className="size-3" aria-hidden="true" /> Compra verificada
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
