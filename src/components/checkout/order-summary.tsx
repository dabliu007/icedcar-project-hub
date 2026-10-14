import Image from '@/lib/shims/image'
import { formatBRL, type CartItem } from '@/components/store/cart-context'
import type { ShippingOption } from '@/lib/shipping'
import { pixDiscount } from '@/lib/pricing'

type OrderSummaryProps = {
  items: CartItem[]
  subtotal: number
  shipping: ShippingOption | null
  /** 5% de desconto no Pix só depois de o cliente tentar pagar no cartão. */
  cardAttempted?: boolean
}

export function OrderSummary({ items, subtotal, shipping, cardAttempted }: OrderSummaryProps) {
  const discount = pixDiscount(subtotal, cardAttempted)
  const total = subtotal - discount + (shipping?.price ?? 0)

  return (
    <div className="flex flex-col gap-5">
      <h2 className="border-b border-border pb-5 text-base font-semibold text-foreground">Resumo da compra</h2>
      <ul className="flex flex-col gap-4">
        {items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-3">
            <div className="relative size-16 shrink-0">
              <div className="relative size-full overflow-hidden rounded-lg border border-border bg-card">
                <Image src="/media/icedcar-main.webp" alt="" fill sizes="64px" className="object-cover" />
              </div>
              <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-foreground text-[11px] font-semibold text-background">
                {item.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium leading-snug text-foreground">{item.title}</p>
              <p className="mt-0.5 break-words text-xs text-muted-foreground">{item.description}</p>
            </div>
            <p className="shrink-0 text-sm font-medium text-foreground">{formatBRL(item.price * item.quantity)}</p>
          </li>
        ))}
      </ul>

      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Produto</dt>
          <dd className="font-medium text-foreground">{formatBRL(subtotal)}</dd>
        </div>
        {discount > 0 && (
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Desconto Pix (5%)</dt>
            <dd className="font-medium text-success">-{formatBRL(discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Frete{shipping && ` (${shipping.name})`}</dt>
          <dd className={shipping?.price === 0 ? 'font-medium text-success' : 'font-medium text-foreground'}>
            {!shipping ? (
              <span className="text-xs font-normal text-muted-foreground">Calculado na próxima etapa</span>
            ) : shipping.price === 0 ? (
              'Grátis'
            ) : (
              formatBRL(shipping.price)
            )}
          </dd>
        </div>
        <div className="mt-2 flex items-baseline justify-between border-t border-border pt-4">
          <dt className="text-base font-semibold text-foreground">Você pagará</dt>
          <dd className="flex items-baseline gap-2">
            <span className="text-xs text-muted-foreground">BRL</span>
            <span className="text-2xl font-semibold text-foreground">{formatBRL(total)}</span>
          </dd>
        </div>
      </dl>
    </div>
  )
}
