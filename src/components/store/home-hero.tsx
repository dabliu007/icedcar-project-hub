import { Gift, Snowflake, TreePine } from 'lucide-react'
import { Stars } from './stars'

export function HomeHero() {
  return (
    <div id="comprar" className="christmas-hero-panel relative isolate flex min-w-0 scroll-mt-20 flex-col overflow-hidden rounded-[26px] px-5 pt-9 pb-11 text-christmas-snow shadow-xl shadow-christmas-pine/15 md:px-8 md:pt-11 md:pb-12">
      <div className="christmas-hero-glow absolute inset-0" aria-hidden="true" />
      <TreePine className="absolute -right-7 -bottom-9 size-44 -rotate-6 text-christmas-snow/5" aria-hidden="true" />
      <Snowflake className="absolute top-5 right-5 size-16 text-christmas-gold/15" aria-hidden="true" />
      <div className="relative z-10">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-christmas-gold/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-christmas-gold ring-1 ring-christmas-gold/25">
          <Gift className="size-3.5" aria-hidden="true" /> Liquida Natal · Feito sob medida
        </span>
        <h1 className="mt-5 text-balance text-[2.1rem] font-extrabold leading-[1.05] text-christmas-snow sm:text-5xl">
          O cooler que tem a <span className="text-christmas-gold">cara do seu carro</span>
        </h1>
        <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-christmas-snow/75">
          A traseira ou a frente do seu carro estampada no cooler, com o seu nome na placa. Um presente que ninguém esquece.
        </p>
        <a href="#avaliacoes" className="mt-7 flex w-fit items-center gap-2 text-sm">
          <Stars className="size-4" />
          <span className="font-bold text-christmas-snow">4,9</span>
          <span className="text-christmas-snow/60">· 661 avaliações</span>
        </a>
      </div>
    </div>
  )
}
