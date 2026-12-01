import { Gift } from 'lucide-react'
import { Stars } from './stars'

export function HomeHero() {
  return (
    <div id="comprar" className="flex min-w-0 scroll-mt-20 flex-col bg-christmas-snow/50 pt-7 pb-10 md:pt-4">
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-christmas-red/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-christmas-red">
        <Gift className="size-3.5" aria-hidden="true" /> Liquida Natal · Feito sob medida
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
    </div>
  )
}
