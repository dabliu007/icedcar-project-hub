'use client'

import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowRight, Gift, RotateCcw, ShieldCheck, Timer, Truck } from 'lucide-react'
import { usePricing } from '@/lib/pricing'
import { formatBRL } from './cart-context'
import { Stars } from './stars'
import { CarPicker, type CarSelection } from './car-picker'
import { CampaignCountdownText } from './campaign-countdown'

const EMPTY_CAR: CarSelection = { brand: null, model: null, year: '' }

/** Título curto da home, logo acima da galeria no celular: o visitante entende o produto antes de rolar. */
export function HomeHeadline({ className = '' }: { className?: string }) {
  return (
    <div className={className}>
      <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">
        <span className="ic-pulse-dot size-1.5 rounded-full bg-cta" aria-hidden="true" />
        Feito sob medida para o seu carro
      </p>
      <h1 className="text-balance text-[1.95rem] font-extrabold leading-[1.02] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
        Cooler em formato de carro <span className="ic-text-gradient">com a cara do seu carro</span> e o seu nome na placa
      </h1>
      <a href="#avaliacoes" className="mt-3 flex w-fit items-center gap-2 text-sm">
        <Stars className="size-4" />
        <span className="font-bold text-white">4,9</span>
        <span className="text-white/60 underline-offset-2 hover:underline">661 avaliações</span>
      </a>
    </div>
  )
}

/**
 * Bloco de compra da home: preço, prazo real da oferta e a primeira escolha (o carro) já aqui.
 * Escolher o carro leva à personalização com o modelo preenchido, encurtando o caminho até o checkout.
 */
export function HomeHero() {
  const { price, compareAt, discount } = usePricing()
  const [car, setCar] = useState<CarSelection>(EMPTY_CAR)
  const navigate = useNavigate()
  const label = car.brand && car.model ? `${car.brand.name} ${car.model.name}` : ''

  function start() {
    void navigate({ to: '/personalizar', search: label ? { carro: label } : {} })
  }

  return (
    <div id="comprar" className="min-w-0 scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-cta/30 bg-cta/10 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white">
        <span className="flex items-center gap-1.5"><Gift className="size-4 text-cta" aria-hidden="true" /> Oferta especial · {discount}% OFF</span>
        <span className="flex items-center gap-1.5 normal-case tracking-normal text-white/80"><Timer className="size-3.5 text-cta" aria-hidden="true" /><CampaignCountdownText prefix="termina em " className="font-bold text-white" /></span>
      </div>

      <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-1">
        <span className="font-display text-5xl font-extrabold tracking-tight text-white">{formatBRL(price)}</span>
        <span className="pb-1.5 text-base text-white/45 line-through">{formatBRL(compareAt)}</span>
        <span className="mb-2 rounded-md bg-success/20 px-2 py-0.5 text-xs font-bold text-[oklch(0.82_0.15_150)]">economize {formatBRL(compareAt - price)}</span>
      </div>
      <p className="mt-1.5 text-sm text-white/65">
        <strong className="text-white">Frete grátis</strong> para todo o Brasil · placa com seu nome e <strong className="text-white">copo personalizado de brinde</strong>
      </p>

      <div className="relative mt-6 rounded-2xl bg-white p-4 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] ring-1 ring-white/20 md:p-5">
        <span aria-hidden="true" className="absolute -top-px left-6 right-6 h-px bg-gradient-to-r from-transparent via-cta to-transparent" />
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-base font-extrabold text-ink">Qual é o seu carro?</p>
            <p className="text-xs text-neutral-500">Comece por aqui — leva menos de 1 minuto.</p>
          </div>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-soft text-xs font-black text-cta">1/3</span>
        </div>
        <div className="mt-3">
          <CarPicker value={car} onChange={setCar} hideYear label="Busque marca ou modelo" />
        </div>
        <button
          id="hero-cta"
          type="button"
          onClick={start}
          className="ic-cta mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-xl text-base font-extrabold uppercase tracking-wide"
        >
          {label ? `Personalizar meu ${car.model?.name}` : 'Personalizar o meu'} <ArrowRight className="size-5" aria-hidden="true" />
        </button>
        <Link to="/personalizar" search={{ sobMedida: true }} className="mt-2.5 block text-center text-xs font-medium text-neutral-500 underline underline-offset-2 hover:text-ink">
          Não achou seu carro? Fazemos sob medida
        </Link>
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs text-white/80">
        {[
          { icon: Truck, t: 'Frete grátis Brasil' },
          { icon: ShieldCheck, t: 'Garantia de 2 anos' },
          { icon: RotateCcw, t: '7 dias para troca' },
          { icon: Gift, t: 'Placa com seu nome' },
        ].map(({ icon: Icon, t }) => (
          <li key={t} className="flex items-center gap-2 font-medium">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-ice ring-1 ring-white/10"><Icon className="size-3.5" aria-hidden="true" /></span>
            {t}
          </li>
        ))}
      </ul>
    </div>
  )
}
