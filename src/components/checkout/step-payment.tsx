'use client'

import { useState } from 'react'
import { ArrowRight, CheckCircle2, CreditCard, Loader2, Lock, ShieldCheck } from 'lucide-react'
import Image from '@/lib/shims/image'
import { cn } from '@/lib/utils'
import { formatBRL } from '@/components/store/cart-context'
import { SafePurchaseNotice } from '@/components/safe-purchase-notice'
import { SectionCard } from './section-card'

type StepPaymentProps = {
  total: number
  onCardAttempted: () => void
  onSubmit: () => void
  loading?: boolean
  error?: string | null
}

export function StepPayment({ total, onCardAttempted, onSubmit, loading, error }: StepPaymentProps) {
  const [cardNotice, setCardNotice] = useState(false)

  return (
    <form
      id="checkout-form-step3"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
      noValidate
      className="flex flex-col gap-4"
    >
      <SectionCard number={3} id="pagamento-title" title="Pagamento" subtitle="Escolha a forma de pagamento.">
      <div className="grid grid-cols-2 gap-3">
        <div aria-current="true" className="flex min-w-0 items-center gap-3 rounded-lg border-2 border-primary bg-primary/5 px-3 py-3">
          <Image src="/payments/pix.svg" alt="" width={28} height={28} className="size-7 shrink-0" />
          <span className="min-w-0">
            <span className="block text-sm font-bold text-foreground">Pix</span>
            <span className="block text-xs text-muted-foreground">{cardNotice ? '5% de desconto' : 'Aprovação imediata'}</span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setCardNotice(true)
            onCardAttempted()
          }}
          aria-expanded={cardNotice}
          className="flex min-w-0 items-center gap-3 rounded-lg border border-border px-3 py-3 text-left"
        >
          <CreditCard className="size-7 shrink-0 text-foreground" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block text-sm font-bold text-foreground">Cartão de crédito</span>
            <span className="block text-xs text-muted-foreground">Clique para ver</span>
          </span>
        </button>
      </div>

      {cardNotice && (
        <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive">
          Ops, essa forma de pagamento está indisponível no momento. Finalize sua compra no Pix com 5% de desconto.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-muted px-4 py-3">
        <Image src="/payments/pix.svg" alt="" width={28} height={28} className="size-7 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Pague com Pix</p>
          <p className="text-xs text-muted-foreground">Após finalizar o pedido, você receberá o código Pix para pagamento no seu banco.</p>
        </div>
        <span className="hidden items-center gap-1 rounded-md bg-success/10 sm:flex px-2 py-1 text-xs font-medium text-success">
          <CheckCircle2 className="size-3.5" aria-hidden="true" /> Aprovação imediata
        </span>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <SubmitButton total={total} loading={loading} className="hidden sm:flex" />
      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
        Seus dados pessoais e de pagamento são processados com segurança e não são armazenados.
      </p>
      <SafePurchaseNotice />
      </SectionCard>
    </form>
  )
}

export function SubmitButton({
  total,
  loading,
  className,
  formId = 'checkout-form-step3',
}: {
  total: number
  loading?: boolean
  className?: string
  formId?: string
}) {
  return (
    <button
      type="submit"
      form={formId}
      disabled={loading}
      aria-busy={loading}
      className={cn(
        'h-14 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-base font-bold uppercase tracking-wide text-primary-foreground shadow-sm transition-colors hover:bg-checkout-accent-hover disabled:opacity-70',
        className,
      )}
    >
      {loading ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Lock className="size-4" aria-hidden="true" />}
      {loading ? 'Gerando Pix...' : `Finalizar compra · ${formatBRL(total)}`}
      {!loading && <ArrowRight className="size-5" aria-hidden="true" />}
    </button>
  )
}
