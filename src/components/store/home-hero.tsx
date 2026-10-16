import { Link } from '@tanstack/react-router'
import { ArrowRight, Check, ShieldCheck, Truck, Sparkles } from 'lucide-react'
import { Stars } from './stars'
import { formatBRL } from './cart-context'
import { COMPARE_AT, PRICE as BASE_PRICE } from '@/lib/pricing'
import { useOfferPrice } from '@/lib/exit-offer'
import { UNBOXING_PHOTOS } from '@/lib/unboxing-photos'

const highlights = ['Gelado por 12h', '60 latas · 45 L', 'Seu carro + seu nome na placa']

export function HomeHero() {
  const price = useOfferPrice(BASE_PRICE)
  const discount = Math.round((1 - price / COMPARE_AT) * 100)
  return (
    <div id="comprar" className="flex min-w-0 scroll-mt-20 flex-col bg-white pt-7 pb-10 md:pt-4">
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand">
        <Sparkles className="size-3.5" aria-hidden="true" /> Feito sob medida
      </span>
      <h1 className="mt-4 text-balance text-[2.1rem] font-extrabold leading-[1.05] text-ink sm:text-5xl">
        O cooler que tem a <span className="text-brand">cara do seu carro</span>
      </h1>
      <p className="mt-4 max-w-md text-pretty text-base leading-relaxed text-neutral-600">
        A traseira ou a frente do seu carro estampada no cooler, com o seu nome na placa. Um presente que ninguém esquece.
      </p>
      <a href="#avaliacoes" className="mt-4 flex w-fit items-center gap-1.5 text-sm">
        <Stars className="size-4" />
        <span className="font-bold text-ink">4,9</span>
        <span className="text-neutral-500">· 661 avaliações</span>
      </a>

      <div className="mt-6 rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
        <div className="flex items-baseline gap-2">
          <span className="text-sm text-neutral-400 line-through">{formatBRL(COMPARE_AT)}</span>
          <span className="rounded-md bg-success/10 px-1.5 py-0.5 text-xs font-bold text-success">{discount}% OFF</span>
        </div>
        <div className="font-display text-4xl font-extrabold tracking-tight text-ink">{formatBRL(price)}</div>
        <p className="mt-2 text-sm font-bold text-success">🎁 A PLACA COM SEU NOME É BRINDE!</p>
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-white p-2.5 ring-1 ring-neutral-200">
          <div className="flex shrink-0 -space-x-3">
            {UNBOXING_PHOTOS.slice(0, 3).map((p) => (
              <img
                key={p.src}
                src={p.src}
                alt={p.alt}
                width={48}
                height={48}
                loading="lazy"
                className="size-12 rounded-full object-cover ring-2 ring-white"
              />
            ))}
          </div>
          <p className="text-xs leading-snug text-neutral-600">
            <span className="font-bold text-ink">+600 clientes</span> já receberam o seu IcedCar.{' '}
            <a href="#unboxing" className="font-semibold text-brand underline-offset-2 hover:underline">Ver fotos</a>
          </p>
        </div>
        <ul className="mt-4 space-y-2">
          {highlights.map((h) => (
            <li key={h} className="flex items-center gap-2 text-sm font-medium text-neutral-700">
              <Check className="size-4 shrink-0 text-success" strokeWidth={2.5} aria-hidden="true" />
              {h}
            </li>
          ))}
        </ul>
        <Link
          to="/personalizar"
          className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-cta text-base font-extrabold uppercase tracking-wide text-white shadow-lg shadow-cta/25 transition hover:bg-cta-hover"
        >
          Personalizar o meu <ArrowRight className="size-5" aria-hidden="true" />
        </Link>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-neutral-700">
          <Truck className="size-4 text-success" aria-hidden="true" /> Frete Expresso: receba em até 3 dias úteis após o pagamento
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-neutral-600">
          <span className="flex items-center gap-1.5"><Truck className="size-4 text-brand" aria-hidden="true" /> Frete grátis Brasil</span>
          <span className="flex items-center gap-1.5"><ShieldCheck className="size-4 text-brand" aria-hidden="true" /> Compra segura</span>
        </div>
      </div>
    </div>
  )
}
