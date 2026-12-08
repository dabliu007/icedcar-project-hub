'use client'

import { useEffect, useRef, useState } from 'react'
import Image from '@/lib/shims/image'
import { ChevronLeft, ChevronRight, Play } from 'lucide-react'
import { cn } from '@/lib/utils'
import { usePricing } from '@/lib/pricing'
import { ChristmasSnow } from '@/components/store/christmas-decorations'
import videoAsset from '@/assets/hero-clip.mp4.asset.json'
import posterAsset from '@/assets/hero-poster.webp.asset.json'

type Slide = { type: 'video' | 'image'; src: string; poster?: string; alt: string }

const images: Slide[] = [
  // Fecha o carrossel: o vídeo só baixa e toca quando o slide fica na frente, sem som.
  {
    type: 'image',
    src: '/media/icedcar-main.webp',
    alt: 'Mini Cooler IcedCar em formato de picape RAM com bebidas e placa personalizada',
  },
  { type: 'image', src: '/media/icedcar-personalizacao.webp', alt: 'Personalização do IcedCar com seu carro e seu nome na placa' },
  { type: 'image', src: '/media/icedcar-capacidade.webp', alt: 'Capacidade do IcedCar: 45 litros, até 60 latas' },
  { type: 'image', src: '/media/bbf5eedb-01a4-4d16-9f6e-0eb5f99d8a8d.webp', alt: 'IcedCar em uso no churrasco' },
  { type: 'image', src: '/media/icedcar-dimensoes.webp', alt: 'Dimensões do IcedCar: 65 × 40 × 38 cm' },
  {
    type: 'video',
    src: videoAsset.url,
    poster: posterAsset.url,
    alt: 'Vídeo do Mini Cooler IcedCar em formato de picape RAM, com a tampa aberta e a placa personalizada',
  },
]

export function ProductGallery({ showDiscount = true }: { showDiscount?: boolean }) {
  const { discount } = usePricing()
  const [active, setActive] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const thumbsRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  // O clipe só toca quando é o slide da frente: fora dele fica pausado.
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (active === images.length - 1) void v.play().catch(() => undefined)
    else v.pause()
  }, [active])

  function handleScroll() {
    const el = trackRef.current
    if (!el || el.clientWidth === 0) return
    const index = Math.round(el.scrollLeft / el.clientWidth)
    if (index !== active) setActive(Math.min(Math.max(index, 0), images.length - 1))
  }

  function goTo(index: number) {
    const el = trackRef.current
    if (!el) return
    const next = (index + images.length) % images.length
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' })
    setActive(next)
  }

  // Move só a tira de miniaturas, sem deixar a página rolar sozinha.
  useEffect(() => {
    const strip = thumbsRef.current
    const thumb = strip?.children[active] as HTMLElement | undefined
    if (!strip || !thumb) return
    const target = thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2
    strip.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
  }, [active])

  return (
    <div className="md:sticky md:top-24">
      <div className="relative overflow-hidden rounded-[28px] bg-neutral-100 ring-1 ring-neutral-200">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          aria-roledescription="carrossel"
          aria-label="Fotos e vídeo do produto"
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((img, i) => (
            <div
              key={img.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} de ${images.length}`}
              className={cn(
                'relative aspect-square w-full shrink-0 snap-center snap-always md:aspect-[4/5]',
                img.type === 'video' && 'flex items-center justify-center overflow-hidden bg-ink',
              )}
            >
              {img.type === 'video' ? (
                <>
                  <img
                    src={img.poster}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 size-full scale-125 object-cover opacity-60 blur-2xl"
                  />
                  <span className="absolute inset-0 bg-ink/40" aria-hidden="true" />
                  <div className="relative aspect-[960/734] w-full">
                    <video
                      ref={videoRef}
                      src={img.src}
                      poster={img.poster}
                      aria-label={img.alt}
                      muted
                      loop
                      playsInline
                      preload="none"
                      className="absolute inset-0 size-full object-cover [mask-image:linear-gradient(to_bottom,transparent_0%,black_7%,black_93%,transparent_100%)]"
                    />
                  </div>
                </>
              ) : (
                <Image
                  src={img.src || '/placeholder.svg'}
                  alt={img.alt}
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

        <ChristmasSnow />

        {showDiscount && (
          <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-cta px-2.5 py-1 text-[11px] font-semibold text-white">
            {'Até ' + discount + '% OFF'}
          </span>
        )}

        {active !== 0 && (
          <span className="pointer-events-none absolute bottom-3 left-3 rounded-sm bg-black/60 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
            65 × 40 × 38 cm · cabe 60 latas
          </span>
        )}
        <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium tabular-nums text-white backdrop-blur-sm">
          {active + 1} / {images.length}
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
        className="flex gap-3 overflow-x-auto pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((img, i) => (
          <button
            key={img.src}
            type="button"
            aria-label={`Ver ${img.type === 'video' ? 'vídeo' : 'imagem'} ${i + 1}`}
            aria-current={active === i}
            onClick={() => goTo(i)}
            className={cn(
              'relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-xl ring-2 ring-offset-2 transition md:w-16',
              active === i ? 'ring-cta' : 'opacity-55 ring-transparent hover:opacity-100',
            )}
          >
            {img.type === 'video' ? (
              <>
                <Image src={img.poster || ''} alt="" fill sizes="64px" className="object-cover" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <Play className="size-4 text-white drop-shadow" fill="currentColor" aria-hidden="true" />
                </span>
              </>
            ) : (
              <Image src={img.src || '/placeholder.svg'} alt="" fill sizes="64px" className="object-cover" />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
