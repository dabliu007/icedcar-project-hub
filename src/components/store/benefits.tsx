import { Gift, Lock, RotateCcw, ShieldCheck, Truck, Undo2 } from 'lucide-react'

const trustItems = [
  { icon: Truck, t: 'Frete grátis para todo o Brasil' },
  { icon: ShieldCheck, t: 'Garantia de 2 anos' },
  { icon: RotateCcw, t: '7 dias para troca' },
  { icon: Gift, t: 'Placa com seu nome de brinde' },
  { icon: Lock, t: 'Compra 100% segura' },
]

/** Faixa de garantias logo abaixo da dobra, rolando sem parar: responde às objeções antes que o visitante pergunte. */
export function TrustMarquee() {
  const items = [...trustItems, ...trustItems, ...trustItems, ...trustItems]
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-graphite py-3.5 text-white">
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-graphite to-transparent" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-graphite to-transparent" />
      <ul className="sr-only">
        {trustItems.map(({ t }) => <li key={t}>{t}</li>)}
      </ul>
      <div aria-hidden="true" className="ic-marquee gap-10 pr-10 text-xs font-bold uppercase tracking-[0.14em]">
        {items.map(({ icon: Icon, t }, i) => (
          <span key={`${t}-${i}`} className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
            <Icon className="size-4 shrink-0 text-cta" aria-hidden="true" />
            {t}
            <span className="ml-8 size-1 rounded-full bg-white/25" />
          </span>
        ))}
      </div>
    </div>
  )
}

export function GuaranteeSection() {
  return (
    <section className="bg-store-soft px-5 py-14">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 rounded-3xl border border-black/5 bg-white p-6 shadow-[0_20px_50px_-30px_rgba(15,20,35,0.4)] text-center shadow-sm md:flex-row md:text-left">
        <span className="flex size-20 shrink-0 flex-col items-center justify-center rounded-full bg-success text-white shadow-lg shadow-success/30">
          <span className="text-2xl font-bold leading-none">7</span>
          <span className="text-[10px] font-bold uppercase">dias</span>
        </span>
        <div>
          <h2 className="text-balance text-xl font-bold text-ink">Risco zero para você</h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Recebeu e não curtiu? Você tem 7 dias para pedir troca ou devolução, sem burocracia. E ainda conta com 2
            anos de garantia contra defeitos de fabricação.
          </p>
          <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs font-semibold text-ink md:justify-start">
            <li className="flex items-center gap-1.5">
              <Undo2 className="size-4 text-success" aria-hidden="true" />
              Troca fácil
            </li>
            <li className="flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-success" aria-hidden="true" />
              Garantia 2 anos
            </li>
            <li className="flex items-center gap-1.5">
              <Truck className="size-4 text-success" aria-hidden="true" />
              Rastreio por e-mail
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
