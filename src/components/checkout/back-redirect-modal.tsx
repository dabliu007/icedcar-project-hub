'use client'

import { Gift } from 'lucide-react'
import { formatBRL } from '@/components/store/cart-context'

/** Oferta mostrada quando o cliente tenta voltar/sair do checkout. */
export function BackRedirectModal({
  price,
  offerPrice,
  onAccept,
  onLeave,
}: {
  price: number
  offerPrice: number
  onAccept: () => void
  onLeave: () => void
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="back-offer-title"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-card text-center shadow-2xl">
        <div className="bg-checkout-dark px-5 py-4 text-checkout-dark-foreground">
          <Gift className="mx-auto size-8 text-checkout-star" aria-hidden="true" />
          <h2 id="back-offer-title" className="mt-2 text-lg font-bold uppercase">Espere! Oferta exclusiva</h2>
        </div>
        <div className="px-5 py-5">
          <p className="text-sm text-muted-foreground">Leve seu Cooler Ice Car personalizado de</p>
          <p className="mt-1 text-base text-muted-foreground line-through">{formatBRL(price)}</p>
          <p className="text-4xl font-bold text-foreground">{formatBRL(offerPrice)}</p>
          <p className="mt-2 text-xs text-muted-foreground">Válido somente agora, nesta compra.</p>
        </div>
        <div className="flex flex-col gap-2 border-t border-border p-4">
          <button
            type="button"
            onClick={onAccept}
            autoFocus
            className="h-12 w-full rounded-lg bg-primary text-sm font-bold uppercase text-primary-foreground transition-colors hover:bg-checkout-accent-hover"
          >
            Quero por {formatBRL(offerPrice)}
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="h-11 w-full rounded-lg border border-border text-sm font-semibold text-muted-foreground"
          >
            Não quero o desconto
          </button>
        </div>
      </div>
    </div>
  )
}
