'use client'

import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Beer, Car, Clock, ShieldCheck, Snowflake } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAR_PAGES } from '@/lib/car-pages'
import { SHOWCASE } from '@/lib/showcase-media'
import { CountUp, Frost, LazyLoopVideo, Reveal, Tilt } from './motion'

const stats = [
  { icon: Snowflake, value: 45, suffix: ' L', label: 'de capacidade' },
  { icon: Beer, value: 60, suffix: '', label: 'latas por vez' },
  { icon: Clock, value: 12, suffix: ' h', label: 'de gelo conservado' },
  { icon: ShieldCheck, value: 2, suffix: ' anos', label: 'de garantia' },
]

/** Cena de cinema em tela cheia: o produto no estúdio escuro, névoa gelada e os números que vendem. */
export function CinematicShowcase() {
  const { desktop, mobile, alt } = SHOWCASE.showroom

  return (
    <section aria-labelledby="showcase-title" className="ic-showroom relative overflow-hidden">
      <div className="relative mx-auto grid max-w-7xl gap-8 px-5 py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:items-center md:gap-12 md:px-8 md:py-24">
        <div className="relative z-10 min-w-0">
          <Reveal as="p" className="text-xs font-bold uppercase tracking-[0.25em] text-cta">Engenharia do gelo</Reveal>
          <Reveal as="h2" delay={80} className="mt-4 text-balance text-4xl font-extrabold leading-[1.02] tracking-tight md:text-6xl" id="showcase-title">
            Gelada do primeiro <span className="ic-text-gradient">ao último gole.</span>
          </Reveal>
          <Reveal as="p" delay={160} className="mt-5 max-w-md text-base leading-relaxed text-white/65">
            Por fora, a cara do seu carro. Por dentro, um cooler de verdade: estrutura rígida, isolamento térmico e espaço para a resenha inteira.
          </Reveal>

          <dl className="mt-9 grid grid-cols-2 gap-3">
            {stats.map(({ icon: Icon, value, suffix, label }, i) => (
              <Reveal key={label} delay={200 + i * 90} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
                <Icon className="size-5 text-ice" aria-hidden="true" />
                <dd className="mt-3 font-display text-3xl font-extrabold tracking-tight">
                  <CountUp to={value} suffix={suffix} />
                </dd>
                <dt className="mt-0.5 text-xs text-white/55">{label}</dt>
              </Reveal>
            ))}
          </dl>
        </div>

        <Reveal scale delay={120} className="relative min-w-0">
          <div aria-hidden="true" className="absolute -inset-10 rounded-full bg-cta/20 blur-3xl" />
          <div className="ic-ring-glow relative overflow-hidden rounded-[28px] ring-1 ring-white/10">
            {/* Só o vídeo visível baixa: vertical no celular, horizontal no computador. */}
            <LazyLoopVideo src={mobile.src} poster={mobile.poster} label={alt} className="aspect-[4/5] w-full object-cover md:hidden" />
            <LazyLoopVideo src={desktop.src} poster={desktop.poster} label={alt} className="hidden aspect-[4/3] w-full object-cover md:block" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-graphite/70 via-transparent to-transparent" />
            <Frost count={14} />
            <span className="ic-glass absolute bottom-4 left-4 flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-white/15">
              <span className="ic-pulse-dot size-2 rounded-full bg-ice" aria-hidden="true" /> Placa com o seu nome
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

const sides = [
  { id: 'traseira', label: 'Traseira', text: 'Tampa da caçamba, lanternas e escapamento: a traseira inconfundível do seu carro.' },
  { id: 'frente', label: 'Frente', text: 'Grade, faróis e o símbolo da marca: a frente do seu carro, encarando a resenha.' },
] as const

/** Escolha frente ou traseira: cartão com inclinação 3D que acompanha o mouse. */
export function FrontOrRear() {
  const [side, setSide] = useState<(typeof sides)[number]['id']>('traseira')
  const active = sides.find((s) => s.id === side) ?? sides[0]

  return (
    <section aria-labelledby="lados-title" className="relative overflow-hidden bg-background px-5 py-16 md:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:items-center md:gap-16">
        <Reveal scale className="order-2 md:order-1">
          <Tilt className="mx-auto max-w-md overflow-hidden rounded-[28px] bg-graphite shadow-[0_40px_80px_-30px_rgba(15,20,35,0.55)]">
            <LazyLoopVideo key={side} src={SHOWCASE[side].src} poster={SHOWCASE[side].poster} label={SHOWCASE[side].alt} className="aspect-square w-full object-cover animate-in fade-in duration-500" />
            <span className="ic-glass absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white ring-1 ring-white/15">Versão {active.label.toLowerCase()}</span>
          </Tilt>
        </Reveal>

        <div className="order-1 md:order-2">
          <Reveal as="p" className="text-xs font-bold uppercase tracking-[0.25em] text-cta">Do seu jeito</Reveal>
          <Reveal as="h2" delay={80} id="lados-title" className="mt-4 text-balance text-3xl font-extrabold leading-tight tracking-tight text-ink md:text-5xl">
            Frente ou traseira? <br className="hidden md:block" />Você escolhe.
          </Reveal>
          <Reveal delay={140} className="mt-7 inline-flex rounded-full bg-store-soft p-1 ring-1 ring-black/5" role="tablist" aria-label="Versão do cooler">
            {sides.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={side === s.id}
                onClick={() => setSide(s.id)}
                className={cn(
                  'h-11 rounded-full px-6 text-sm font-bold transition-all',
                  side === s.id ? 'bg-graphite text-white shadow-lg' : 'text-neutral-500 hover:text-ink',
                )}
              >
                {s.label}
              </button>
            ))}
          </Reveal>
          <p key={active.id} className="mt-5 max-w-md text-base leading-relaxed text-neutral-600 animate-in fade-in slide-in-from-bottom-1 duration-500">
            {active.text} Em qualquer versão, a placa sai com o nome que você quiser.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-ink">
            {[`${CAR_PAGES.length} modelos prontos, ou sob medida para o seu`, 'Cor do seu carro informada na personalização', 'Mesmo cooler de 45 L nas duas versões'].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-orange-soft text-cta"><Car className="size-3.5" aria-hidden="true" /></span>
                {t}
              </li>
            ))}
          </ul>
          <Link to="/personalizar" className="ic-cta mt-8 inline-flex h-14 items-center gap-2 rounded-xl px-8 text-sm font-extrabold uppercase tracking-wide">
            Montar o meu <ArrowRight className="size-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}

type Moment = { key: string; tag: string; title: string; media: { src: string; alt: string; poster?: string } }
const moments: Moment[] = [
  { key: 'churrasco', tag: 'Churrasco', title: 'O centro da resenha', media: SHOWCASE.churrasco },
  { key: 'praia', tag: 'Praia', title: 'Gelada até o pôr do sol', media: SHOWCASE.praia },
  { key: 'virtus', tag: 'Seu nome', title: 'A placa é sua: escreva o que quiser', media: SHOWCASE.virtus },
  { key: 'mini', tag: 'Qualquer carro', title: 'Do sedã ao Mini, a cara do seu', media: SHOWCASE.mini },
]

/** Onde o IcedCar vai: carrossel lateral no celular, três colunas no computador. */
export function LifestyleMoments() {
  return (
    <section aria-labelledby="momentos-title" className="bg-graphite py-16 text-white md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Reveal as="p" className="text-xs font-bold uppercase tracking-[0.25em] text-cta">Vai com você</Reveal>
            <Reveal as="h2" delay={80} id="momentos-title" className="mt-4 text-balance text-3xl font-extrabold tracking-tight md:text-5xl">
              Pra todo rolê.
            </Reveal>
          </div>
          <Reveal as="p" delay={120} className="max-w-sm text-sm text-white/60">
            Churrasco, praia, piscina ou garagem: onde ele chega, vira assunto.
          </Reveal>
        </div>
      </div>
      <div className="no-scrollbar mt-9 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 md:mx-auto md:grid md:max-w-7xl md:grid-cols-4 md:overflow-visible md:px-8">
        {moments.map((m, i) => (
          <Reveal key={m.key} delay={i * 110} className="group relative aspect-[4/5] w-[78%] shrink-0 snap-start overflow-hidden rounded-3xl ring-1 ring-white/10 md:w-auto">
            {m.media.poster ? (
              <LazyLoopVideo src={m.media.src} poster={m.media.poster} label={m.media.alt} className="absolute inset-0 size-full object-cover" />
            ) : (
              <img src={m.media.src} alt={m.media.alt} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105 motion-reduce:transform-none" />
            )}
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <span className="ic-glass rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ring-1 ring-white/15">{m.tag}</span>
              <h3 className="mt-3 text-2xl font-extrabold leading-tight">{m.title}</h3>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
