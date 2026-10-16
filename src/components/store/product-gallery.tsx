'use client'

import { useEffect, useRef, useState } from 'react'
import Image from '@/lib/shims/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { DISCOUNT_PERCENT } from '@/lib/pricing'
import ramTrx from '@/assets/hero-ram-trx.webp.asset.json'
import hiluxAlcas from '@/assets/hero-hilux-alcas.webp.asset.json'
import interior from '@/assets/hero-interior.webp.asset.json'
import tresModelos from '@/assets/hero-tres-modelos.webp.asset.json'
import heroVideo from '@/assets/hero-video.mp4.asset.json'
import heroVideoPoster from '@/assets/hero-video-poster.webp.asset.json'

type Slide =
  | { type: 'video'; src: string; poster: string; alt: string }
  | { type: 'image'; src: string; alt: string }

const slides: Slide[] = [
  { type: 'video', src: heroVideo.url, poster: heroVideoPoster.url, alt: 'IcedCar RAM TRX preto cheio de gelo com latas de Brahma e placa personalizada' },
  { type: 'image', src: tresModelos.url, alt: 'Três IcedCar personalizados lado a lado: Hilux SRX branca, RAM 4x4 vinho e Silverado LTZ preta' },
  { type: 'image', src: hiluxAlcas.url, alt: 'IcedCar Toyota Hilux SRX fechado, com alça retrátil e rodinhas, ao lado da piscina' },
  { type: 'image', src: interior.url, alt: 'Interior do IcedCar Toyota Hilux SRX com a tampa aberta, mostrando o compartimento térmico' },
  { type: 'image', src: ramTrx.url, alt: 'IcedCar RAM TRX preto, aberto e cheio de gelo com latas de cerveja, com placa personalizada' },
]

export function ProductGallery({ showDiscount = true }: { showDiscount?: boolean }) {
  const [active, setActive] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const thumbsRef = useRef<HTMLDivElement>(null)

  function handleScroll() {
    const el = trackRef.current
    if (!el || el.clientWidth === 0) return
    const index = Math.round(el.scrollLeft / el.clientWidth)
    if (index !== active) setActive(Math.min(Math.max(index, 0), slides.length - 1))
  }

  function goTo(index: number) {
    const el = trackRef.current
    if (!el) return
    const next = (index + slides.length) % slides.length
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' })
    setActive(next)
  }

  useEffect(() => {
    const thumb = thumbsRef.current?.children[active] as HTMLElement | undefined
    thumb?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }, [active])

  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (active === 0) {
      video.play().catch(() => {})
    } else {
      video.pause()
      video.currentTime = 0
    }
  }, [active])

  return (
    <div className="md:sticky md:top-24">
      <div className="relative overflow-hidden rounded-xl bg-neutral-100 md:rounded-[28px]">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          aria-roledescription="carrossel"
          aria-label="Fotos do produto"
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((slide, i) => (
            <div
              key={slide.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} de ${slides.length}`}
              className="relative aspect-square w-full shrink-0 snap-center snap-always"
            >
              {slide.type === 'video' ? (
                <video
                  ref={videoRef}
                  src={slide.src}
                  poster={slide.poster}
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-label={slide.alt}
                  className="absolute inset-0 size-full object-cover"
                />
              ) : (
                <Image
                  src={slide.src || '/placeholder.svg'}
                  alt={slide.alt}
                  fill
                  priority={i === 0}
                  loading={i === 0 ? undefined : 'lazy'}
                  sizes="(min-width: 768px) 58vw, 100vw"
                  className="object-cover"
                />
              )}
            </div>
          ))}
        </div>

        {showDiscount && (
          <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-cta px-2.5 py-1 text-[11px] font-semibold text-white">
            {'Até ' + DISCOUNT_PERCENT + '% OFF'}
          </span>
        )}

        <span className="pointer-events-none absolute bottom-3 left-3 rounded-sm bg-black/60 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
          65 × 40 × 38 cm · cabe 60 latas
        </span>
        <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium tabular-nums text-white backdrop-blur-sm">
          {active + 1} / {slides.length}
        </span>

        <button
          type="button"
          aria-label="Imagem anterior"
          onClick={() => goTo(active - 1)}
          className="absolute top-1/2 left-3 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Próxima imagem"
          onClick={() => goTo(active + 1)}
          className="absolute top-1/2 right-3 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      <div
        ref={thumbsRef}
        className="flex gap-2 overflow-x-auto pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            aria-label={`Ver imagem ${i + 1}`}
            aria-current={active === i}
            onClick={() => goTo(i)}
            className={cn(
              'relative aspect-square w-14 shrink-0 overflow-hidden rounded-xl ring-2 ring-offset-2 transition md:w-16',
              active === i ? 'ring-cta' : 'opacity-55 ring-transparent hover:opacity-100',
            )}
          >
            <Image
              src={(slide.type === 'video' ? slide.poster : slide.src) || '/placeholder.svg'}
              alt=""
              fill
              sizes="64px"
              className="object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  )
}
