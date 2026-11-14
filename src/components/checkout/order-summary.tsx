import { Minus, Plus, Settings } from 'lucide-react'
import Image from '@/lib/shims/image'
import { formatBRL, type CartItem } from '@/components/store/cart-context'
import type { ShippingOption } from '@/lib/shipping'
import { pixDiscount } from '@/lib/pricing'
import { couponDiscount } from '@/lib/coupons'

type OrderSummaryProps = {
  items: CartItem[]
  subtotal: number
  shipping: ShippingOption | null
  /** 5% de desconto no Pix só depois de o cliente tentar pagar no cartão. */
  cardAttempted?: boolean
  compact?: boolean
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
}

export function OrderSummary({
  items,
  subtotal,
  shipping,
  cardAttempted,
  compact,
  coupon,
  mainQuantity,
  onAddUnit,
  onRemoveUnit,
  maxUnits = 10,
  minUnits = 1,
}: OrderSummaryProps) {
  const discount = pixDiscount(subtotal, cardAttempted)
  const beforeCoupon = subtotal - discount + (shipping?.price ?? 0)
  const couponOff = couponDiscount(beforeCoupon, coupon)
  const total = beforeCoupon - couponOff

  const coolers = items.filter((item) => !item.productId)
  const extras = items.filter((item) => item.productId)
  const units = mainQuantity ?? coolers.reduce((n, item) => n + item.quantity, 0)
  const coolerTotal = coolers.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const atLimit = items.reduce((n, item) => n + item.quantity, 0) >= maxUnits
  const descriptions = Array.from(new Set(coolers.map((item) => item.description).filter(Boolean)))
  const stepper = compact && Boolean(onAddUnit || onRemoveUnit)

  return (
    <div className="flex flex-col gap-4">
      {!compact && (
        <div>
          <h2 className="text-xl font-bold text-foreground">Resumo do pedido</h2>
          <p className="text-xs text-muted-foreground">Confira os detalhes do seu cooler personalizado.</p>
        </div>
      )}

      {stepper && coolers.length > 0 && (
        <div className="flex items-start gap-3">
          <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
            <Image src={coolers[0].image ?? '/media/icedcar-main.webp'} alt="" fill sizes="64px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold leading-snug text-foreground">{coolers[0].title}</p>
            {descriptions.map((description) => (
              <p key={description} className="mt-0.5 break-words text-xs text-muted-foreground">
                {description}
              </p>
            ))}
            <div className="mt-2 inline-flex items-center gap-1 rounded-full border border-border bg-card p-1">
              <button
                type="button"
                onClick={onRemoveUnit}
                disabled={!onRemoveUnit || units <= minUnits}
                aria-label="Remover uma unidade"
                className="flex size-7 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted disabled:opacity-40"
              >
                <Minus className="size-3.5" aria-hidden="true" />
              </button>
              <span className="min-w-7 text-center text-sm font-bold text-foreground" aria-live="polite">
                {units}
              </span>
              <button
                type="button"
                onClick={onAddUnit}
                disabled={!onAddUnit || atLimit}
                aria-label="Adicionar uma unidade"
                className="flex size-7 items-center justify-center rounded-full bg-checkout-dark text-checkout-dark-foreground transition-opacity hover:opacity-85 disabled:opacity-40"
              >
                <Plus className="size-3.5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              Cada unidade é personalizada e tem sua própria placa.
            </p>
          </div>
          <p className="shrink-0 text-base font-bold text-foreground">{formatBRL(coolerTotal)}</p>
        </div>
      )}

      {!stepper && coolers.map((item) => <ItemRow key={item.id} item={item} compact={compact} />)}
      {extras.map((item) => <ItemRow key={item.id} item={item} compact={compact} />)}

      <dl className="flex flex-col gap-1.5 border-t border-border pt-4 text-sm">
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
          <dd className={shipping?.price === 0 ? 'font-medium text-success' : 'text-foreground'}>
            {!shipping ? 'Calculado na entrega' : shipping.price === 0 ? 'Grátis' : formatBRL(shipping.price)}
          </dd>
        </div>
        {couponOff > 0 && (
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Cupom {coupon}</dt>
            <dd className="font-medium text-success">-{formatBRL(couponOff)}</dd>
          </div>
        )}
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

function ItemRow({ item, compact }: { item: CartItem; compact?: boolean }) {
  return (
    <div className="flex flex-col gap-3">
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
          <p className="mt-0.5 text-xs text-muted-foreground">
            Quantidade: {item.quantity} unidade{item.quantity > 1 ? 's' : ''}
          </p>
        </div>
        <p className="shrink-0 text-base font-bold text-foreground">{formatBRL(item.price * item.quantity)}</p>
      </div>
    </div>
  )
}
