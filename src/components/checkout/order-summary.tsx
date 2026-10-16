import { Settings } from 'lucide-react'
import Image from '@/lib/shims/image'
import { formatBRL, type CartItem } from '@/components/store/cart-context'
import type { ShippingOption } from '@/lib/shipping'
import { pixDiscount, totalDiscount } from '@/lib/pricing'
import { couponRate } from '@/lib/coupons'

type OrderSummaryProps = {
  items: CartItem[]
  subtotal: number
  shipping: ShippingOption | null
  /** 5% de desconto no Pix só depois de o cliente tentar pagar no cartão. */
  cardAttempted?: boolean
  compact?: boolean
  coupon?: string | null
}

export function OrderSummary({ items, subtotal, shipping, cardAttempted, compact, coupon }: OrderSummaryProps) {
  const rate = couponRate(coupon)
  const pixOff = pixDiscount(subtotal, cardAttempted)
  const discount = totalDiscount(subtotal, cardAttempted, rate)
  const couponOff = Math.round((discount - pixOff) * 100) / 100
  const total = subtotal - discount + (shipping?.price ?? 0)

  return (
    <div className="flex flex-col gap-4">
      {!compact && (
        <div>
          <h2 className="text-xl font-bold text-foreground">Resumo do pedido</h2>
          <p className="text-xs text-muted-foreground">Confira os detalhes do seu cooler personalizado.</p>
        </div>
      )}
      {items.map((item) => (
        <div key={item.id} className="flex flex-col gap-3">
          {!compact && (
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted">
              <Image src={item.image ?? '/media/icedcar-main.webp'} alt="" fill sizes="400px" className="object-cover" />
            </div>
          )}
          <div className="flex items-start gap-3">
            {compact && (
              <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                <Image src={item.image ?? '/media/icedcar-main.webp'} alt="" fill sizes="64px" className="object-cover" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-base font-bold leading-snug text-foreground">{item.title}</p>
              <p className="mt-0.5 break-words text-xs text-muted-foreground">{item.description}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Quantidade: {item.quantity} unidade{item.quantity > 1 ? 's' : ''}</p>
            </div>
            <p className="shrink-0 text-base font-bold text-foreground">{formatBRL(item.price * item.quantity)}</p>
          </div>
        </div>
      ))}

      <dl className="flex flex-col gap-1.5 border-t border-border pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="text-foreground">{formatBRL(subtotal)}</dd>
        </div>
        {couponOff > 0 && (
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Cupom {coupon} ({Math.round(rate * 100)}%)</dt>
            <dd className="font-medium text-success">-{formatBRL(couponOff)}</dd>
          </div>
        )}
        {pixOff > 0 && (
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Desconto Pix (5%)</dt>
            <dd className="font-medium text-success">-{formatBRL(pixOff)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Frete{shipping && ` (${shipping.name})`}</dt>
          <dd className={shipping?.price === 0 ? 'font-medium text-success' : 'text-foreground'}>
            {!shipping ? '—' : shipping.price === 0 ? 'Grátis' : formatBRL(shipping.price)}
          </dd>
        </div>
        <div className="mt-2 flex items-baseline justify-between border-t border-border pt-3">
          <dt className="text-base font-bold text-foreground">Total do pedido</dt>
          <dd className="text-2xl font-bold text-foreground">{formatBRL(total)}</dd>
        </div>
      </dl>

      {!compact && (
        <div className="flex gap-3 rounded-lg bg-muted p-4">
          <Settings className="mt-0.5 size-5 shrink-0 text-foreground" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-foreground">Produção personalizada</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Seu cooler será produzido especialmente com o nome escolhido na placa.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
