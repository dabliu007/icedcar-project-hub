'use client'

import { useState } from 'react'
import { CreditCard, Loader2, Lock, ShieldCheck } from 'lucide-react'
import Image from '@/lib/shims/image'
import { cn } from '@/lib/utils'
import { SectionCard } from './section-card'
import { BackButton } from './step-information'
import { OrderBumps } from './order-bumps'
import type { OrderBumpId } from '@/lib/order-bumps'

type StepPaymentProps = {
  total: number
  onCardAttempted: () => void
  onSubmit: () => void
  loading?: boolean
  error?: string | null
  onBack?: () => void
  selectedBumps: string[]
  onToggleBump: (id: OrderBumpId) => void
}

export function StepPayment({ total, onCardAttempted, onSubmit, loading, error, onBack, selectedBumps, onToggleBump }: StepPaymentProps) {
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
      <div className="flex flex-col gap-3">
        <div aria-current="true" className="flex min-w-0 items-center gap-3 rounded-lg border-2 border-foreground bg-card px-3 py-3.5">
          <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-foreground">
            <span className="size-2.5 rounded-full bg-foreground" />
          </span>
          <Image src="/payments/pix.svg" alt="" width={24} height={24} className="size-6 shrink-0" />
          <span className="min-w-0 flex-1 text-sm font-semibold text-foreground">
            Pix {cardNotice && <span className="ml-1 text-xs font-bold text-success">5% OFF</span>}
          </span>
          <span className="shrink-0 rounded-md bg-checkout-dark px-2 py-1 text-[10px] font-bold uppercase text-checkout-dark-foreground">Aprovação imediata</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setCardNotice(true)
            onCardAttempted()
          }}
          aria-expanded={cardNotice}
          className="flex min-w-0 items-center gap-3 rounded-lg border border-border bg-card px-3 py-3.5 text-left"
        >
          <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-2 border-input" />
          <CreditCard className="size-6 shrink-0 text-foreground" aria-hidden="true" />
          <span className="min-w-0 flex-1 text-sm font-semibold text-foreground">Cartão de crédito</span>
        </button>
      </div>

      {cardNotice && (
        <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive">
          Ops, essa forma de pagamento está indisponível no momento. Finalize sua compra no Pix com 5% de desconto.
        </p>
      )}

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <OrderBumps selected={selectedBumps} onToggle={onToggleBump} disabled={loading} />

      <div className="flex gap-3">
        {onBack && <BackButton onClick={onBack} />}
        <SubmitButton total={total} loading={loading} className="flex" />
      </div>
      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
        Seus dados pessoais e de pagamento são processados com segurança e não são armazenados.
      </p>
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
        'h-14 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary px-2 text-[13px] font-bold uppercase text-primary-foreground shadow-sm transition-colors hover:bg-checkout-accent-hover disabled:opacity-70',
        className,
      )}
    >
      {loading ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Lock className="size-4" aria-hidden="true" />}
      {loading ? 'Gerando Pix...' : 'Efetuar pagamento'}
      
    </button>
  )
}
