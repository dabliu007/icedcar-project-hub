import Image from '@/lib/shims/image'
import { formatBRL, type CartItem } from '@/components/store/cart-context'
import type { ShippingOption } from '@/lib/shipping'

type OrderSummaryProps = {
  items: CartItem[]
  subtotal: number
  shipping: ShippingOption | null
}

export function OrderSummary({ items, subtotal, shipping }: OrderSummaryProps) {
  const total = subtotal + (shipping?.price ?? 0)

  return (
    <div className="flex flex-col gap-5">
      <ul className="flex flex-col gap-4">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-4">
            <div className="relative size-16 shrink-0">
              <div className="relative size-full overflow-hidden rounded-lg border border-neutral-200 bg-white">
                <Image src="/media/icedcar-main.webp" alt="" fill sizes="64px" className="object-cover" />
              </div>
              <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-neutral-600 text-[11px] font-semibold text-white">
                {item.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium leading-snug text-ink">{item.title}</p>
              <p className="mt-0.5 truncate text-xs text-neutral-500">{item.description}</p>
            </div>
            <p className="shrink-0 text-sm font-medium text-ink">{formatBRL(item.price * item.quantity)}</p>
          </li>
        ))}
      </ul>

      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-neutral-600">Subtotal</dt>
          <dd className="font-medium text-ink">{formatBRL(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-neutral-600">Frete{shipping && ` (${shipping.name})`}</dt>
          <dd className={shipping?.price === 0 ? 'font-medium text-success' : 'font-medium text-ink'}>
            {!shipping ? (
              <span className="text-xs font-normal text-neutral-500">Calculado na próxima etapa</span>
            ) : shipping.price === 0 ? (
              'Grátis'
            ) : (
              formatBRL(shipping.price)
            )}
          </dd>
        </div>
        <div className="mt-2 flex items-baseline justify-between border-t border-neutral-200 pt-4">
          <dt className="text-base font-semibold text-ink">Total</dt>
          <dd className="flex items-baseline gap-2">
            <span className="text-xs text-neutral-500">BRL</span>
            <span className="text-xl font-semibold text-ink">{formatBRL(total)}</span>
          </dd>
        </div>
      </dl>
    </div>
  )
}
