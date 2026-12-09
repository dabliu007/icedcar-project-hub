import { Minus, Plus } from 'lucide-react'
import { formatBRL, type CartItem } from '@/components/store/cart-context'
import type { ShippingOption } from '@/lib/shipping'
import { pixDiscount, usePricing } from '@/lib/pricing'
import { couponDiscount } from '@/lib/coupons'

const COOLER_IMAGE = '/media/icedcar-main.webp'

type OrderSummaryProps = {
  items: CartItem[]
  subtotal: number
  shipping: ShippingOption | null
  /** 5% de desconto no Pix só depois de o cliente tentar pagar no cartão. */
  cardAttempted?: boolean
  coupon?: string | null
  /** Unidades do cooler no pedido. */
  mainQuantity?: number
  /** Adiciona uma unidade personalizada ao pedido. */
  onAddUnit?: () => void
  /** Remove uma unidade do pedido. */
  onRemoveUnit?: () => void
  /** Limite de unidades no pedido. */
  maxUnits?: number
  /** Mínimo de unidades: o botão de remover trava nesse valor. */
  minUnits?: number
  /** Campo de cupom, mostrado entre os itens e os totais. */
  couponSlot?: React.ReactNode
  /** Mantido por compatibilidade: o resumo sempre usa o layout de lista. */
  compact?: boolean
}

export function OrderSummary({
  items,
  subtotal,
  shipping,
  cardAttempted,
  coupon,
  mainQuantity,
  onAddUnit,
  onRemoveUnit,
  maxUnits = 10,
  minUnits = 1,
  couponSlot,
}: OrderSummaryProps) {
  const { compareAt } = usePricing()
  const discount = pixDiscount(subtotal, cardAttempted)
  const beforeCoupon = subtotal - discount + (shipping?.price ?? 0)
  const couponOff = couponDiscount(beforeCoupon, coupon)
  const total = beforeCoupon - couponOff

  const coolers = items.filter((item) => !item.productId)
  const extras = items.filter((item) => item.productId)
  const units = mainQuantity ?? coolers.reduce((n, item) => n + item.quantity, 0)
  const atLimit = items.reduce((n, item) => n + item.quantity, 0) >= maxUnits
  // Economia real: preço de referência da vitrine menos o preço cobrado, mais os descontos aplicados.
  const listSavings = coolers.reduce((sum, item) => sum + Math.max(0, compareAt - item.price) * item.quantity, 0)
  const savings = listSavings + discount + couponOff

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-4">
        {coolers.map((item, index) => (
          <li key={item.id} className="flex items-start gap-3">
            <Thumb src={item.image ?? COOLER_IMAGE} quantity={item.quantity} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold leading-snug text-foreground">{item.title}</p>
              <p className="mt-0.5 break-words text-xs leading-snug text-muted-foreground">{item.description}</p>
              {index === coolers.length - 1 && (onAddUnit || onRemoveUnit) && (
                <div className="mt-2 inline-flex items-center gap-1 rounded-full border border-border bg-card p-0.5">
                  <button
                    type="button"
                    onClick={onRemoveUnit}
                    disabled={!onRemoveUnit || units <= minUnits}
                    aria-label="Remover uma unidade"
                    className="flex size-7 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted disabled:opacity-30"
                  >
                    <Minus className="size-3.5" aria-hidden="true" />
                  </button>
                  <span className="min-w-6 text-center text-sm font-bold text-foreground" aria-live="polite" aria-label={`${units} unidades`}>
                    {units}
                  </span>
                  <button
                    type="button"
                    onClick={onAddUnit}
                    disabled={!onAddUnit || atLimit}
                    aria-label="Adicionar uma unidade"
                    className="flex size-7 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted disabled:opacity-30"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
            <div className="shrink-0 text-right">
              {compareAt > item.price && <p className="text-[11px] text-muted-foreground line-through">{formatBRL(compareAt * item.quantity)}</p>}
              <p className="text-sm font-bold text-foreground">{formatBRL(item.price * item.quantity)}</p>
            </div>
          </li>
        ))}
        {extras.map((item) => (
          <li key={item.id} className="flex items-start gap-3">
            <Thumb src={item.image ?? COOLER_IMAGE} quantity={item.quantity} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold leading-snug text-foreground">{item.title}</p>
              <p className="mt-0.5 text-xs text-success">Adicionado ao pedido</p>
            </div>
            <p className="shrink-0 text-sm font-bold text-foreground">{formatBRL(item.price * item.quantity)}</p>
          </li>
        ))}
      </ul>

      {couponSlot && <div className="border-t border-border pt-4">{couponSlot}</div>}

      <dl className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="text-foreground">{formatBRL(subtotal)}</dd>
        </div>
        {discount > 0 && (
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Desconto Pix (5%)</dt>
            <dd className="font-medium text-success">-{formatBRL(discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Frete{shipping && ` (${shipping.name})`}</dt>
          <dd className={shipping?.price === 0 ? 'font-semibold text-success' : 'text-foreground'}>
            {!shipping ? 'Informe o CEP' : shipping.price === 0 ? 'Grátis' : formatBRL(shipping.price)}
          </dd>
        </div>
        {couponOff > 0 && (
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Cupom {coupon}</dt>
            <dd className="font-medium text-success">-{formatBRL(couponOff)}</dd>
          </div>
        )}
        <div className="mt-1 flex items-baseline justify-between border-t border-border pt-3">
          <dt className="text-base font-extrabold text-foreground">Total</dt>
          <dd className="text-2xl font-extrabold tracking-tight text-foreground">{formatBRL(total)}</dd>
        </div>
      </dl>

      {savings > 0 && (
        <p className="rounded-lg bg-success/10 px-3 py-2 text-center text-sm font-bold text-success">
          Você está economizando {formatBRL(savings)} nesta compra
        </p>
      )}
    </div>
  )
}

function Thumb({ src, quantity }: { src: string; quantity: number }) {
  return (
    <span className="relative shrink-0">
      <img src={src} alt="" width={64} height={64} loading="lazy" className="size-16 rounded-lg border border-border bg-muted object-cover" />
      <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-checkout-dark text-[11px] font-bold text-checkout-dark-foreground">
        {quantity}
      </span>
    </span>
  )
}
