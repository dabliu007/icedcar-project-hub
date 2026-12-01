import { Link } from '@tanstack/react-router'
import { ArrowRight, Gift, Snowflake } from 'lucide-react'
import { cn } from '@/lib/utils'
import { usePricing } from '@/lib/pricing'
import { formatBRL } from './cart-context'

/** Card de preço da home: a única unidade à venda, com o valor de referência riscado e o selo de desconto. */
export function HomeKitCard({ className }: { className?: string }) {
  const { price, compareAt, discount } = usePricing()
  return (
    <div className={cn('christmas-candy-top relative min-w-0 overflow-hidden rounded-xl border border-christmas-gold/50 bg-card p-5 pt-7 shadow-sm', className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-foreground">1 Unidade</span>
        <span className="shrink-0 rounded-md bg-christmas-red/10 px-2 py-1 text-xs font-bold text-christmas-red">{discount}% OFF</span>
      </div>
      <span className="mt-3 block text-sm text-muted-foreground line-through">{formatBRL(compareAt)}</span>
      <p className="mt-1 font-display text-4xl font-extrabold tracking-tight text-foreground">{formatBRL(price)}</p>
      <p className="mt-2 text-xs text-muted-foreground">à vista no Pix · Frete grátis Brasil</p>
    </div>
  )
}

/** Aviso da Liquida Natal: desconto no Pix, copo de brinde e validade por estoque. */
export function LiquidaNatalNotice({ className }: { className?: string }) {
  const { discount } = usePricing()
  return (
    <div className={cn('christmas-candy-top relative overflow-hidden rounded-xl border border-christmas-gold/60 bg-christmas-red p-5 pt-7 text-christmas-snow shadow-lg shadow-christmas-red/15', className)}>
      <Snowflake className="absolute -right-3 -top-3 size-20 text-christmas-snow/10" aria-hidden="true" />
      <p className="relative flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide">
        <Gift className="size-4 shrink-0 text-christmas-gold" aria-hidden="true" /> Liquida Natal · {discount}% OFF
      </p>
      <p className="relative mt-3 text-xs leading-relaxed">
        Promoção válida <strong>somente no Pix até 18/12/2026</strong>. Depois, retorna ao valor padrão. <strong>Compras na Liquida Natal ganham um copo personalizado de brinde.</strong>
      </p>
      <p className="relative mt-3 text-[11px] text-christmas-snow/75">Válido somente enquanto durarem os estoques.</p>
      <div className="relative mt-4 flex items-center gap-2.5 rounded-lg bg-christmas-snow/10 px-4 py-3 text-xs">
        <Gift className="size-4 shrink-0 text-christmas-gold" aria-hidden="true" />
        <span><strong>Presente de Natal:</strong> copo personalizado e placa com seu nome.</span>
      </div>
    </div>
  )
}

/** Seção da página inicial: aviso da campanha que leva à personalização. */
export function LiquidaNatalKits({ className }: { className?: string }) {
  return (
    <section id="kits" className={cn('min-w-0 scroll-mt-24', className)}>
      <HomeKitCard />
      <LiquidaNatalNotice className="mt-6" />
      <Link
        to="/personalizar"
        className="mt-7 flex h-14 items-center justify-center gap-2 rounded-xl bg-cta text-base font-bold uppercase tracking-wide text-primary-foreground hover:bg-cta-hover"
      >
        Personalizar o meu <ArrowRight className="size-5" aria-hidden="true" />
      </Link>
    </section>
  )
}
