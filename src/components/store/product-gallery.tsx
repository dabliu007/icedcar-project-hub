'use client'

import { useEffect, useRef, useState } from 'react'
import Image from '@/lib/shims/image'
import { Check, ChevronLeft, ChevronRight, Play, Truck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Stars } from './stars'
import { DISCOUNT_PERCENT } from '@/lib/pricing'
import videoAsset from '@/assets/hero-clip.mp4.asset.json'
import posterAsset from '@/assets/hero-poster.webp.asset.json'

type Slide =
  | { type: 'video'; src: string; poster: string; alt: string }
  | { type: 'image'; src: string; alt: string }

const images: Slide[] = [
  // Abre o carrossel: vídeo do cooler tocando sozinho, sem som.
  {
    type: 'video',
    src: '/hero-clip-test.webm',
    poster: posterAsset.url,
    alt: 'Vídeo do Mini Cooler IcedCar em formato de picape RAM, com a tampa aberta e a placa personalizada',
  },
  { type: 'image', src: '/media/icedcar-main.webp', alt: 'Mini Cooler IcedCar em formato de picape RAM com bebidas e placa personalizada' },
  { type: 'image', src: '/media/icedcar-personalizacao.webp', alt: 'Personalização do IcedCar com seu carro e seu nome na placa' },
  { type: 'image', src: '/media/icedcar-capacidade.webp', alt: 'Capacidade do IcedCar: 45 litros, até 60 latas' },
  { type: 'image', src: '/media/bbf5eedb-01a4-4d16-9f6e-0eb5f99d8a8d.webp', alt: 'IcedCar em uso no churrasco' },
  { type: 'image', src: '/media/icedcar-dimensoes.webp', alt: 'Dimensões do IcedCar: 65 × 40 × 38 cm' },
]

export function ProductGallery({ showDiscount = true }: { showDiscount?: boolean }) {
  const [active, setActive] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const thumbsRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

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

  useEffect(() => {
    const thumb = thumbsRef.current?.children[active] as HTMLElement | undefined
    thumb?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }, [active])

  // O vídeo abre o carrossel e toca sozinho (sem som). Pausa quando outra imagem entra.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = true
    if (active === 0) {
      void video.play().catch(() => {})
    } else {
      video.pause()
    }
  }, [active])

  return (
    <div className="md:sticky md:top-24">
      <div className="relative overflow-hidden rounded-[28px] bg-neutral-100 ring-1 ring-neutral-200">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          aria-roledescription="carrossel"
          aria-label="Fotos do produto"
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((img, i) => (
            <div
              key={img.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} de ${images.length}`}
              className={cn(
                'relative aspect-[4/5] w-full shrink-0 snap-center snap-always',
                img.type === 'video' && 'flex flex-col overflow-hidden bg-ink',
              )}
            >
              {img.type === 'video' ? (
                <>
                  <div className="relative aspect-[960/734] w-full shrink-0">
                    <video
                      ref={videoRef}
                      src={img.src}
                      poster={img.poster}
                      aria-label={img.alt}
                      muted
                      loop
                      playsInline
                      autoPlay
                      preload="metadata"
                      className="absolute inset-0 size-full object-cover"
                    />
                  </div>
                  <div className="flex min-h-0 flex-1 flex-col justify-between px-5 pt-4 pb-5">
                    <div>
                      <img src="/brand/icedcar-logo-white.svg" alt="IcedCar" className="h-4 w-auto" />
                      <p className="mt-3 text-lg leading-snug font-extrabold text-white">
                        A placa com seu nome <span className="text-brand">é brinde</span>
                      </p>
                    </div>
                    <ul className="mt-3 space-y-1.5">
                      {['Gelado por 12h', '60 latas · 45 L', 'Seu carro + seu nome na placa'].map((h) => (
                        <li key={h} className="flex items-center gap-2 text-xs font-medium text-white/75">
                          <Check className="size-3.5 shrink-0 text-success" strokeWidth={2.5} aria-hidden="true" />
                          {h}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 flex items-end justify-between gap-3">
                      <p className="flex items-center gap-1.5 text-xs text-white/60">
                        <Stars className="size-3.5" />
                        <span className="font-bold text-white">4,9</span> · 661 avaliações
                      </p>
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-white/70">
                        <Truck className="size-3.5 text-success" aria-hidden="true" /> Frete grátis Brasil
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <Image
                  src={img.src || '/placeholder.svg'}
                  alt={img.alt}
                  fill
                  priority={i === 1}
                  loading={i === 1 ? undefined : 'lazy'}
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
        className="flex gap-2 overflow-x-auto pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((img, i) => (
          <button
            key={img.src}
            type="button"
            aria-label={img.type === 'video' ? 'Ver vídeo' : `Ver imagem ${i + 1}`}
            aria-current={active === i}
            onClick={() => goTo(i)}
            className={cn(
              'relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-xl ring-2 ring-offset-2 transition md:w-16',
              img.type === 'video' && 'bg-ink',
              active === i ? 'ring-cta' : 'opacity-55 ring-transparent hover:opacity-100',
            )}
          >
            {img.type === 'video' ? (
              <>
                <Image src={img.poster} alt="" fill sizes="64px" className="object-contain" />
                <Play className="absolute inset-0 m-auto size-5 text-white drop-shadow" aria-hidden="true" />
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
