import Image from '@/lib/shims/image'
import { Link } from '@tanstack/react-router'
import { CampaignCountdownBlocks } from './campaign-countdown'
import { Check, Gift, X } from 'lucide-react'
import { Frost, LazyLoopVideo } from './motion'

const rows = [
  'Personalizado com seu carro',
  'Seu nome na placa',
  'Garantia de 2 anos',
  'Frete grátis',
  'Suporte humano',
]

export function Comparison() {
  return (
    <section className="px-5 py-12">
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-cta">Sem comparação</p>
        <h2 className="mt-3 text-balance text-2xl font-bold text-ink md:text-3xl">IcedCar vs. cooler comum</h2>

        <div className="mt-8 w-full overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
          <div className="grid grid-cols-[1.8fr_1fr_1fr] items-center border-b border-neutral-200">
            <span />
            <div className="flex h-12 items-center justify-center bg-ink">
              <Image src="/brand/icedcar-logo-white.svg" alt="IcedCar" width={64} height={20} />
            </div>
            <span className="text-xs font-semibold text-neutral-500">Comum</span>
          </div>
          {rows.map((row) => (
            <div key={row} className="grid grid-cols-[1.8fr_1fr_1fr] border-b border-neutral-100 last:border-b-0">
              <span className="flex min-h-12 items-center px-4 py-2 text-left text-sm font-medium text-ink">{row}</span>
              <span className="flex items-center justify-center bg-ink">
                <span className="flex size-6 items-center justify-center rounded-full bg-success">
                  <Check className="size-3.5 text-white" strokeWidth={3.5} aria-label="Sim" />
                </span>
              </span>
              <span className="flex items-center justify-center">
                <span className="flex size-6 items-center justify-center rounded-full bg-neutral-100">
                  <X className="size-3.5 text-neutral-400" strokeWidth={3.5} aria-label="Não" />
                </span>
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 flex w-full items-center gap-4 rounded-2xl bg-success/5 p-5 text-left ring-1 ring-success/20">
          <span className="flex size-14 shrink-0 flex-col items-center justify-center rounded-full bg-success text-white">
            <span className="text-xl font-bold leading-none">7</span>
            <span className="text-[9px] font-bold uppercase">dias</span>
          </span>
          <div>
            <h3 className="text-sm font-bold text-ink">Risco zero para você</h3>
            <p className="mt-1 text-xs leading-relaxed text-neutral-600">
              7 dias para troca ou devolução, sem burocracia, e 2 anos de garantia contra defeitos de fabricação.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function FinalCta() {
  return (
    <section className="px-5 py-12">
      <div className="ic-showroom ic-ring-glow relative mx-auto max-w-5xl overflow-hidden rounded-3xl text-white">
        <Frost count={12} />
        <div className="relative aspect-[8/7] w-full md:hidden">
          <LazyLoopVideo src="/media/showcase/ram-branca.mp4" poster="/media/showcase/ram-branca.webp" label="Cooler IcedCar RAM 3500 branco com a tampa aberta" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-graphite to-transparent" />
        </div>
        <div className="flex flex-col items-center gap-6 px-6 pb-10 text-center md:flex-row md:gap-12 md:p-12 md:text-left">
          <div className="relative hidden aspect-[8/7] w-80 shrink-0 overflow-hidden rounded-3xl ring-1 ring-white/10 md:block">
            <LazyLoopVideo src="/media/showcase/ram-branca.mp4" poster="/media/showcase/ram-branca.webp" label="Cooler IcedCar RAM 3500 branco com a tampa aberta" className="absolute inset-0 size-full object-cover" />
          </div>
          <div className="flex flex-col items-center gap-5 md:items-start">
            <span className="flex items-center gap-1.5 rounded-full bg-cta/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cta">
              <Gift className="size-3.5" aria-hidden="true" /> Oferta especial · tempo limitado
            </span>
            <h2 className="text-balance text-2xl font-bold leading-tight md:text-3xl">
              Garanta o seu com o preço da oferta
            </h2>
            <p className="text-sm leading-relaxed text-white/70">Válida até <strong className="text-white">18/12/2026</strong> · Enquanto durarem os estoques.</p>
            <CampaignCountdownBlocks dark />
            <Link
              to="/personalizar"
              className="ic-cta mt-4 flex h-14 w-full items-center justify-center rounded-2xl px-8 font-bold uppercase tracking-wide text-primary-foreground md:w-auto"
            >
              Personalizar o meu agora
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
