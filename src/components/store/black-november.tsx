import { Link } from '@tanstack/react-router'
import { ArrowRight, Flame } from 'lucide-react'
import { cn } from '@/lib/utils'
import { usePricing } from '@/lib/pricing'
import { formatBRL } from './cart-context'

/** Card de preço da home: a única unidade à venda, com o valor de referência riscado e o selo de desconto. */
export function HomeKitCard({ className }: { className?: string }) {
  const { price, compareAt, discount } = usePricing()
  return (
    <div className={cn('min-w-0 rounded-xl border border-border bg-background p-4', className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-foreground">1 Unidade</span>
        <span className="shrink-0 rounded-md bg-success/10 px-2 py-1 text-xs font-bold text-success">{discount}% OFF</span>
      </div>
      <span className="mt-1 block text-sm text-muted-foreground line-through">{formatBRL(compareAt)}</span>
      <p className="font-display text-4xl font-extrabold tracking-tight text-foreground">{formatBRL(price)}</p>
      <p className="mt-1 text-xs text-muted-foreground">à vista no Pix · Frete grátis Brasil</p>
    </div>
  )
}

/** Aviso da campanha de novembro: desconto, copo brinde e validade por estoque. */
export function BlackNovemberNotice({ className }: { className?: string }) {
  const { discount: DISCOUNT_PERCENT } = usePricing()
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

/** Seção da página inicial: aviso da campanha que leva à personalização. */
export function BlackNovemberKits({ className }: { className?: string }) {
  return (
    <section id="kits" className={cn('min-w-0 scroll-mt-24', className)}>
      <HomeKitCard />
      <BlackNovemberNotice className="mt-4" />
      <Link
        to="/personalizar"
        className="mt-5 flex h-14 items-center justify-center gap-2 rounded-xl bg-cta text-base font-bold uppercase tracking-wide text-primary-foreground hover:bg-cta-hover"
      >
        Personalizar o meu <ArrowRight className="size-5" aria-hidden="true" />
      </Link>
    </section>
  )
}
