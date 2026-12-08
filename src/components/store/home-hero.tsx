'use client'

import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowRight, Gift, RotateCcw, ShieldCheck, Truck, Timer } from 'lucide-react'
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
      <h1 className="text-balance text-[1.7rem] font-extrabold leading-[1.08] tracking-tight text-ink sm:text-4xl lg:text-[2.6rem]">
        Cooler em formato de carro <span className="text-cta">com a cara do seu carro</span> e o seu nome na placa
      </h1>
      <a href="#avaliacoes" className="mt-2.5 flex w-fit items-center gap-2 text-sm">
        <Stars className="size-4" />
        <span className="font-bold text-ink">4,9</span>
        <span className="text-neutral-500 underline-offset-2 hover:underline">661 avaliações</span>
      </a>
    </div>
  )
}

/**
 * Bloco de compra da home: preço, prazo real da campanha e a primeira escolha (o carro) já aqui.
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
      <div className="rounded-xl bg-christmas-red px-4 py-2.5 text-christmas-snow">
        <p className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs font-bold uppercase tracking-wide">
          <span className="flex items-center gap-1.5"><Gift className="size-4 text-christmas-gold" aria-hidden="true" /> Liquida Natal · {discount}% OFF</span>
          <span className="flex items-center gap-1.5 normal-case tracking-normal"><Timer className="size-3.5" aria-hidden="true" /><CampaignCountdownText prefix="termina em " className="font-bold" /></span>
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-x-3 gap-y-1">
        <span className="text-4xl font-extrabold tracking-tight text-ink">{formatBRL(price)}</span>
        <span className="pb-1 text-base text-neutral-400 line-through">{formatBRL(compareAt)}</span>
        <span className="mb-1.5 rounded-md bg-success/10 px-2 py-0.5 text-xs font-bold text-success">economize {formatBRL(compareAt - price)}</span>
      </div>
      <p className="mt-1 text-sm text-neutral-600">
        <strong className="text-ink">Frete grátis</strong> para todo o Brasil · placa com seu nome e <strong className="text-ink">copo personalizado de brinde</strong>
      </p>

      <div className="mt-5 rounded-2xl border-2 border-ink/90 bg-white p-4 shadow-[0_6px_0_0_var(--color-ink)]">
        <p className="text-base font-extrabold text-ink">Qual é o seu carro?</p>
        <p className="mb-3 text-xs text-neutral-500">Comece por aqui — leva menos de 1 minuto.</p>
        <CarPicker value={car} onChange={setCar} hideYear label="Busque marca ou modelo" />
        <button
          id="hero-cta"
          type="button"
          onClick={start}
          className="mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-cta text-base font-extrabold uppercase tracking-wide text-white shadow-lg shadow-cta/25 transition hover:bg-cta-hover active:scale-[0.99]"
        >
          {label ? `Personalizar meu ${car.model?.name}` : 'Personalizar o meu'} <ArrowRight className="size-5" aria-hidden="true" />
        </button>
        <Link to="/personalizar" search={{ sobMedida: true }} className="mt-2.5 block text-center text-xs font-medium text-neutral-500 underline underline-offset-2 hover:text-ink">
          Não achou seu carro? Fazemos sob medida
        </Link>
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs text-neutral-700">
        {[
          { icon: Truck, t: 'Frete grátis Brasil' },
          { icon: ShieldCheck, t: 'Garantia de 2 anos' },
          { icon: RotateCcw, t: '7 dias para troca' },
          { icon: Gift, t: 'Placa com seu nome' },
        ].map(({ icon: Icon, t }) => (
          <li key={t} className="flex items-center gap-2 font-medium">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-success/10 text-success"><Icon className="size-3.5" aria-hidden="true" /></span>
            {t}
          </li>
        ))}
      </ul>
    </div>
  )
}
