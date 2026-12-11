import { ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { usePaymentBeneficiary, PAYMENT_BENEFICIARY_ROLE } from '@/lib/payment-beneficiary'

export function SafePurchaseNotice({ className }: { className?: string }) {
  const beneficiary = usePaymentBeneficiary()
  return (
    <div className={cn('flex gap-3 rounded-xl border border-success/25 bg-success/5 p-4', className)}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
        <ShieldCheck className="size-5" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-ink">Pagamento via Pix</p>
        <p className="text-pretty text-[13px] leading-relaxed text-neutral-600">
          Confira o valor e o beneficiário ({beneficiary}, {PAYMENT_BENEFICIARY_ROLE}) no aplicativo do seu banco antes de confirmar.
          Consulte nossas políticas de entrega, troca e reembolso.
        </p>
      </div>
    </div>
  )
}
