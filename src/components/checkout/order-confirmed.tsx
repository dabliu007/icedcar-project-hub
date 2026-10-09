import Link from '@/lib/shims/link'
import { CheckCircle2 } from 'lucide-react'
import { OrderSummary } from './order-summary'
import type { CartItem } from '@/components/store/cart-context'
import { formatAddress, type CustomerInfo, type PaymentMethod } from '@/lib/checkout'
import { formatEta, type ShippingOption } from '@/lib/shipping'

export type ConfirmedOrder = {
  number: string
  method: PaymentMethod
  info: CustomerInfo
  items: CartItem[]
  subtotal: number
  shipping: ShippingOption
  extraDays: number
}

export function OrderConfirmed({ order }: { order: ConfirmedOrder }) {
  const firstName = order.info.name.trim().split(/\s+/)[0]

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6 px-5 py-8">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 size-9 shrink-0 text-success" aria-hidden="true" />
        <div>
          <p className="text-xs text-neutral-500">Pedido #{order.number}</p>
          <h1 className="text-xl font-semibold text-ink">Obrigado, {firstName}!</h1>
        </div>
      </div>

      <div className="rounded-lg border border-neutral-200 p-4">
        <h2 className="text-sm font-semibold text-ink">
          {order.method === 'pix' ? 'Aguardando pagamento via Pix' : 'Pedido confirmado'}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-neutral-600">
          {order.method === 'pix'
            ? `Enviamos o código Pix para ${order.info.email}. Seu IcedCar entra em produção assim que o pagamento for confirmado.`
            : `Você vai receber a confirmação e o acompanhamento do pedido em ${order.info.email}.`}
        </p>
      </div>

      <dl className="flex flex-col gap-4 rounded-lg border border-neutral-200 p-4 text-sm">
        <div>
          <dt className="font-medium text-ink">Entrega</dt>
          <dd className="mt-0.5 text-neutral-600">{formatAddress(order.info)}</dd>
        </div>
        <div>
          <dt className="font-medium text-ink">Envio</dt>
          <dd className="mt-0.5 text-neutral-600">
            {order.shipping.name} · {formatEta(order.shipping, order.extraDays)}
          </dd>
        </div>
      </dl>

      <div className="rounded-lg bg-neutral-50 p-4">
        <OrderSummary items={order.items} subtotal={order.subtotal} shipping={order.shipping} />
      </div>

      <Link
        href="/"
        className="flex h-13 items-center justify-center rounded-lg bg-ink text-[15px] font-semibold text-white"
      >
        Voltar para a loja
      </Link>
    </div>
  )
}
