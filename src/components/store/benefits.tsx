import { Gift, Lock, RotateCcw, ShieldCheck, Truck, Undo2 } from 'lucide-react'

const trustItems = [
  { icon: Truck, t: 'Frete grátis para todo o Brasil' },
  { icon: ShieldCheck, t: 'Garantia de 2 anos' },
  { icon: RotateCcw, t: '7 dias para troca' },
  { icon: Gift, t: 'Placa com seu nome de brinde' },
  { icon: Lock, t: 'Compra 100% segura' },
]

/** Faixa de garantias logo abaixo da dobra: responde às objeções antes que o visitante pergunte. */
export function TrustMarquee() {
  return (
    <div className="border-y border-white/10 bg-ink px-5 py-3.5">
      <ul className="mx-auto flex max-w-6xl snap-x gap-6 overflow-x-auto text-xs font-bold uppercase tracking-wide text-white [scrollbar-width:none] md:justify-between md:overflow-visible [&::-webkit-scrollbar]:hidden">
        {trustItems.map(({ icon: Icon, t }) => (
          <li key={t} className="flex shrink-0 snap-start items-center gap-2">
            <Icon className="size-4 shrink-0 text-christmas-gold" aria-hidden="true" />
            {t}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function GuaranteeSection() {
  return (
    <section className="border-y border-black/5 bg-cream px-5 py-14">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 rounded-3xl border border-success/20 bg-white p-6 text-center shadow-sm md:flex-row md:text-left">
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
