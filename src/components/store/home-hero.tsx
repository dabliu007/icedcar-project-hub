import { Link } from '@tanstack/react-router'
import { ArrowRight, Gift, Snowflake, TreePine } from 'lucide-react'
import { usePricing } from '@/lib/pricing'
import { formatBRL } from './cart-context'
import { Stars } from './stars'

export function HomeHero() {
  const { price, compareAt, discount } = usePricing()
  return (
    <div id="comprar" className="christmas-hero-panel relative isolate flex min-w-0 scroll-mt-20 flex-col overflow-hidden rounded-[26px] px-5 pt-7 pb-7 text-christmas-snow shadow-xl shadow-christmas-pine/15 md:px-8 md:pt-11 md:pb-12">
      <div className="christmas-hero-glow absolute inset-0" aria-hidden="true" />
      <TreePine className="absolute -right-7 -bottom-9 size-44 -rotate-6 text-christmas-snow/5" aria-hidden="true" />
      <Snowflake className="absolute top-5 right-5 size-16 text-christmas-gold/15" aria-hidden="true" />
      <div className="relative z-10">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-christmas-gold/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-christmas-gold ring-1 ring-christmas-gold/25">
          <Gift className="size-3.5" aria-hidden="true" /> Liquida Natal · Feito sob medida
        </span>
        <h1 className="mt-4 text-balance text-[2.1rem] font-extrabold leading-[1.05] text-christmas-snow sm:text-5xl md:mt-5">
          O cooler que tem a <span className="text-christmas-gold">cara do seu carro</span>
        </h1>
        <p className="mt-4 max-w-md text-pretty text-base leading-relaxed text-christmas-snow/75 md:mt-5">
          A traseira ou a frente do seu carro estampada no cooler, com o seu nome na placa. Um presente que ninguém esquece.
        </p>
        <a href="#avaliacoes" className="mt-5 flex w-fit items-center gap-2 text-sm md:mt-7">
          <Stars className="size-4" />
          <span className="font-bold text-christmas-snow">4,9</span>
          <span className="text-christmas-snow/60">· 661 avaliações</span>
        </a>

        {/* No celular, preço e botão logo abaixo da foto: o resumo completo vem mais abaixo. */}
        <div className="mt-6 md:hidden">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-christmas-snow">{formatBRL(price)}</span>
            <span className="text-sm text-christmas-snow/55 line-through">{formatBRL(compareAt)}</span>
            <span className="rounded-md bg-christmas-gold/20 px-1.5 py-0.5 text-xs font-bold text-christmas-gold">{discount}% OFF</span>
          </div>
          <p className="mt-1 text-xs text-christmas-snow/70">no Pix · frete grátis · placa com seu nome de brinde</p>
          <Link
            id="hero-cta"
            to="/personalizar"
            className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-cta py-3.5 text-base font-bold uppercase tracking-wide text-primary-foreground hover:bg-cta-hover"
          >
            Personalizar o meu <ArrowRight className="size-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  )
}
