'use client'

import { useEffect, useRef } from 'react'
import { ScrollRail } from './scroll-rail'
import srxVideo from '@/assets/inside-icedcar/por-dentro-hilux-srx.mp4.asset.json'
import srxPoster from '@/assets/inside-icedcar/por-dentro-hilux-srx.webp.asset.json'
import sw4Video from '@/assets/inside-icedcar/por-dentro-hilux-sw4.mp4.asset.json'
import sw4Poster from '@/assets/inside-icedcar/por-dentro-hilux-sw4.webp.asset.json'
import s10Video from '@/assets/inside-icedcar/por-dentro-chevrolet-s10.mp4.asset.json'
import s10Poster from '@/assets/inside-icedcar/por-dentro-chevrolet-s10.webp.asset.json'

type Clip = {
  model: string
  view: string
  video: { url: string }
  poster: { url: string }
}

const clips: Clip[] = [
  { model: 'Toyota Hilux SRX', view: 'traseira', video: srxVideo, poster: srxPoster },
  { model: 'Toyota Hilux SW4', view: 'frontal', video: sw4Video, poster: sw4Poster },
  { model: 'Chevrolet S10', view: 'traseira', video: s10Video, poster: s10Poster },
]

/**
 * Um clipe por cooler: o vídeo só baixa e toca quando aparece na tela, sem som,
 * e fica na foto de capa quando a pessoa prefere menos movimento.
 */
function PlayingClip({ model, view, video, poster }: Clip) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void el.play().catch(() => undefined)
        else el.pause()
      },
      { threshold: 0.4 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <video
      ref={ref}
      src={video.url}
      poster={poster.url}
      aria-label={`Vídeo do cooler personalizado em formato de ${model}, parte ${view}, com a tampa abrindo`}
      muted
      loop
      playsInline
      preload="none"
      className="aspect-square w-full bg-ink object-cover"
    />
  )
}

export function InsideIcedCar() {
  return (
    <section id="por-dentro" className="scroll-mt-20 bg-cream py-12 md:py-16" aria-labelledby="por-dentro-title">
      <div className="mx-auto max-w-5xl">
        <div className="px-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-cta">Bastidores</p>
          <h2
            id="por-dentro-title"
            className="mt-3 text-balance text-2xl font-bold leading-tight text-ink md:text-3xl"
          >
            Por dentro da IcedCar
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-neutral-600">
            Vídeos reais dos coolers que saem da nossa oficina. Você vê o acabamento por fora, a tampa abrindo e o
            espaço interno antes de escolher o seu.
          </p>
        </div>

        <div className="mt-7">
          <ScrollRail label="Vídeos de coolers personalizados da IcedCar" className="md:grid md:grid-cols-3 md:overflow-visible">
            {clips.map((clip) => (
              <li key={clip.model} className="w-full min-w-0 shrink-0 snap-start md:w-auto">
                <figure className="overflow-hidden rounded-2xl border border-border bg-card">
                  <PlayingClip {...clip} />
                  <figcaption className="px-4 py-3 text-center text-sm font-semibold text-card-foreground">
                    {clip.model}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ScrollRail>
        </div>
      </div>
    </section>
  )
}
