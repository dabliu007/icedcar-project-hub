'use client'

import Image from '@/lib/shims/image'
import { formatBRL } from '@/components/store/cart-context'
import type { PaymentMethod } from '@/lib/checkout'
import { SafePurchaseNotice } from '@/components/safe-purchase-notice'
import { StepActions } from './step-actions'

type StepPaymentProps = {
  total: number
  onBack: () => void
  onSubmit: (method: PaymentMethod) => void
  loading?: boolean
  error?: string | null
}

const CARD_BRANDS = ['visa', 'mastercard', 'american-express']

export function StepPayment({ total, onBack, onSubmit, loading, error }: StepPaymentProps) {
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    onSubmit('pix')
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
      <fieldset>
        <legend className="mb-1 text-base font-semibold text-foreground">Forma de pagamento</legend>
        <p className="mb-4 text-sm text-muted-foreground">Todas as transações são seguras e criptografadas.</p>

        <div className="overflow-hidden rounded-md bg-card">
          <label className="flex cursor-pointer items-center gap-3 bg-primary/5 px-4 py-4">
            <input
              type="radio"
              name="payment"
              checked
              readOnly
              className="size-4 shrink-0 accent-primary"
            />
            <span className="flex-1 text-sm font-medium text-foreground">Pix</span>
            <span className="rounded bg-success/10 px-2 py-0.5 text-[11px] font-medium text-success">Aprovação imediata</span>
            <Image src="/payments/pix.svg" alt="" width={36} height={24} className="h-6 w-auto" />
          </label>
          <div className="border-t border-border bg-card px-4 py-4 text-sm leading-relaxed text-muted-foreground">
            Ao finalizar, você recebe o QR Code e o código Pix copia e cola. O pedido entra em produção assim que o pagamento é confirmado.
          </div>

          <label
            aria-disabled="true"
            className="flex cursor-not-allowed items-center gap-3 border-t border-border px-4 py-4 opacity-50"
          >
            <input
              type="radio"
              name="payment"
              disabled
              className="size-4 shrink-0"
            />
            <span className="flex flex-1 flex-col">
              <span className="text-sm font-medium text-foreground">Cartão de crédito</span>
              <span className="text-xs text-muted-foreground">Indisponível no momento</span>
            </span>
            <span className="flex items-center gap-1 grayscale">
              {CARD_BRANDS.map((brand) => (
                <Image key={brand} src={`/payments/${brand}.svg`} alt="" width={34} height={22} className="h-5 w-auto" />
              ))}
            </span>
          </label>
        </div>

        <SafePurchaseNotice className="mt-4" />
      </fieldset>

      {error && (
        <p role="alert" className="rounded-md border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <StepActions
        submitLabel={`Pagar ${formatBRL(total)} com Pix`}
        backLabel="Voltar ao envio"
        onBack={onBack}
        secure
        loading={loading}
      />
    </form>
  )
}
