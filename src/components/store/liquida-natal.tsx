import { Link } from '@tanstack/react-router'
import { ArrowRight, Gift, Timer } from 'lucide-react'
import { cn } from '@/lib/utils'
import { usePricing } from '@/lib/pricing'
import { formatBRL } from './cart-context'
import { CampaignCountdownText } from './campaign-countdown'

/** Card de preço da home: a única unidade à venda, com o valor de referência riscado e o selo de desconto. */
export function HomeKitCard({ className }: { className?: string }) {
  const { price, compareAt, discount } = usePricing()
  return (
    <div className={cn('relative min-w-0 overflow-hidden rounded-2xl border border-black/5 bg-card p-5 shadow-[0_20px_50px_-30px_rgba(15,20,35,0.45)]', className)}>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-[image:var(--gradient-cta)]" />
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-foreground">1 Unidade</span>
        <span className="shrink-0 rounded-md bg-orange-soft px-2 py-1 text-xs font-bold text-cta">{discount}% OFF</span>
      </div>
      <span className="mt-3 block text-sm text-muted-foreground line-through">{formatBRL(compareAt)}</span>
      <p className="mt-1 font-display text-4xl font-extrabold tracking-tight text-foreground">{formatBRL(price)}</p>
      <p className="mt-2 text-xs text-muted-foreground">Frete grátis Brasil</p>
    </div>
  )
}

/** Aviso da oferta especial: validade real da campanha, copo de brinde e estoque. */
export function LiquidaNatalNotice({ className }: { className?: string }) {
  const { discount } = usePricing()
  return (
    <div className={cn('ic-showroom relative overflow-hidden rounded-2xl p-5 shadow-lg ring-1 ring-white/10', className)}>
      <p className="relative flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide">
        <Gift className="size-4 shrink-0 text-cta" aria-hidden="true" /> Oferta especial · {discount}% OFF
      </p>
      <p className="relative mt-3 text-xs leading-relaxed text-white/80">
        Promoção válida <strong className="text-white">até 18/12/2026</strong>. Depois, retorna ao valor padrão. <strong className="text-white">Compras durante a oferta ganham um copo personalizado de brinde.</strong>
      </p>
      <p className="relative mt-2 flex items-center gap-1.5 text-xs text-white/70"><Timer className="size-3.5 text-cta" aria-hidden="true" /><CampaignCountdownText prefix="Termina em " className="font-bold text-white" /></p>
      <p className="relative mt-3 text-[11px] text-white/55">Válido somente enquanto durarem os estoques.</p>
      <div className="relative mt-4 flex items-center gap-2.5 rounded-lg bg-white/[0.07] px-4 py-3 text-xs ring-1 ring-white/10">
        <Gift className="size-4 shrink-0 text-cta" aria-hidden="true" />
        <span><strong>Brinde:</strong> copo personalizado e placa com seu nome.</span>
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
        className="ic-cta mt-7 flex h-14 items-center justify-center gap-2 rounded-xl text-base font-bold uppercase tracking-wide text-primary-foreground"
      >
        Personalizar o meu <ArrowRight className="size-5" aria-hidden="true" />
      </Link>
    </section>
  )
}
