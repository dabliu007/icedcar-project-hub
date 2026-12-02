'use client'

import { useRef, useState } from 'react'
import { Play } from 'lucide-react'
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
 * Um vídeo embaixo do outro: começa na foto de capa e só roda quando a pessoa
 * aperta o botão de reproduzir. Os controles aparecem para pausar e avançar.
 */
function PlayableClip({ model, view, video, poster }: Clip) {
  const ref = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)

  const start = () => {
    const el = ref.current
    if (!el) return
    void el
      .play()
      .then(() => setStarted(true))
      .catch(() => setStarted(false))
  }

  return (
    <div className="relative overflow-hidden rounded-t-2xl bg-ink">
      <video
        ref={ref}
        src={video.url}
        poster={poster.url}
        aria-label={`Vídeo do cooler personalizado em formato de ${model}, parte ${view}, com a tampa abrindo`}
        muted
        playsInline
        controls={started}
        preload="none"
        onPlay={() => setStarted(true)}
        className="aspect-square w-full bg-ink object-cover"
      />
      {!started && (
        <button
          type="button"
          onClick={start}
          aria-label={`Reproduzir vídeo do cooler ${model}`}
          className="absolute inset-0 grid place-items-center bg-ink/25 transition-colors hover:bg-ink/15"
        >
          <span className="grid size-16 place-items-center rounded-full bg-cta text-primary-foreground shadow-xl shadow-cta/30">
            <Play className="size-7 translate-x-0.5" fill="currentColor" aria-hidden="true" />
          </span>
        </button>
      )}
    </div>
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

        <ul className="mt-7 flex flex-col gap-6 px-5 md:gap-8">
          {clips.map((clip) => (
            <li key={clip.model} className="mx-auto w-full max-w-xl min-w-0">
              <figure className="overflow-hidden rounded-2xl border border-border bg-card">
                <PlayableClip {...clip} />
                <figcaption className="px-4 py-3 text-center text-sm font-semibold text-card-foreground">
                  {clip.model}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
