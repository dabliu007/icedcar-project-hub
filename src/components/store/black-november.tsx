import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Flame } from 'lucide-react'
import { cn } from '@/lib/utils'
import { DISCOUNT_PERCENT } from '@/lib/pricing'
import { KitSelector } from './kit-selector'

/** Aviso da campanha de novembro: desconto, copo brinde e validade por estoque. */
export function BlackNovemberNotice({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-xl border border-store-dark bg-store-dark p-3 text-store-on-dark', className)}>
      <p className="flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide">
        <Flame className="size-4 shrink-0 text-cta" aria-hidden="true" /> Black November · {DISCOUNT_PERCENT}% OFF
      </p>
      <p className="mt-1 text-xs leading-relaxed">
        Em novembro todas as compras saem com {DISCOUNT_PERCENT}% de desconto e <strong>todos ganham um copo personalizado</strong> com a marca do carro escolhido e o nome da placa.
      </p>
      <p className="mt-1 text-[11px] opacity-75">Válido somente enquanto durarem os estoques.</p>
    </div>
  )
}

/** Seção da página inicial: escolha do kit que leva à personalização. */
export function BlackNovemberKits({ className }: { className?: string }) {
  const [units, setUnits] = useState(2)
  return (
    <section id="kits" className={cn('mx-auto max-w-2xl scroll-mt-24', className)}>
      <h2 className="text-center text-2xl font-extrabold uppercase tracking-tight text-foreground">Queima de estoque Black November! 🔥</h2>
      <BlackNovemberNotice className="mt-4" />
      <div className="mt-5"><KitSelector value={units} onChange={setUnits} /></div>
      <Link
        to="/personalizar"
        search={{ kit: units }}
        className="mt-5 flex h-14 items-center justify-center gap-2 rounded-xl bg-cta text-base font-bold uppercase tracking-wide text-primary-foreground hover:bg-cta-hover"
      >
        Personalizar {units > 1 ? `meus ${units} coolers` : 'o meu'} <ArrowRight className="size-5" aria-hidden="true" />
      </Link>
    </section>
  )
}
