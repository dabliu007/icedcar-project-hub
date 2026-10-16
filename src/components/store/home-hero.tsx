import { Link } from '@tanstack/react-router'
import { Stars } from './stars'
import { formatBRL } from './cart-context'
import { COMPARE_AT, PRICE as BASE_PRICE } from '@/lib/pricing'
import { useOfferPrice } from '@/lib/exit-offer'

export function HomeHero() {
  const price = useOfferPrice(BASE_PRICE)
  const discount = Math.round((1 - price / COMPARE_AT) * 100)
  return (
    <div id="comprar" className="flex min-w-0 scroll-mt-16 flex-col bg-white pt-4 pb-6 md:pt-4 md:pb-10">
      <h1 className="text-balance text-2xl font-bold leading-tight text-ink sm:text-4xl">
        Cooler personalizado com o seu carro
      </h1>
      <p className="mt-2 text-pretty text-sm leading-relaxed text-neutral-600 sm:text-base">
        A frente ou a traseira do seu carro no cooler, com o seu nome na placa. 45 litros, até 60 latas.
      </p>
      <a href="#avaliacoes" className="mt-2 flex w-fit items-center gap-1.5 text-sm">
        <Stars className="size-4" />
        <span className="font-semibold text-ink">4,9</span>
        <span className="text-neutral-500">· 661 avaliações</span>
      </a>

      <div className="mt-4 flex flex-wrap items-baseline gap-x-2">
        <span className="text-3xl font-bold tracking-tight text-ink">{formatBRL(price)}</span>
        <span className="text-sm text-neutral-400 line-through">{formatBRL(COMPARE_AT)}</span>
        <span className="text-sm font-semibold text-success">{discount}% off</span>
      </div>
      <p className="mt-1 text-sm text-neutral-700">Placa com o seu nome de brinde.</p>

      <Link
        id="cta-principal"
        to="/personalizar"
        className="mt-4 flex h-12 w-full items-center justify-center rounded-lg bg-cta text-base font-bold text-white transition hover:bg-cta-hover"
      >
        Personalizar e comprar
      </Link>
      <p className="mt-3 text-center text-xs text-neutral-500">
        Frete grátis para todo o Brasil · Pix seguro · 7 dias para troca
      </p>
    </div>
  )
}
