'use client'

import { useState } from 'react'
import { CreditCard, Gift, Loader2, Lock, ShieldCheck, Ticket } from 'lucide-react'
import Image from '@/lib/shims/image'
import { cn } from '@/lib/utils'
import { Field } from './field'
import { SectionCard } from './section-card'
import { BackButton } from './step-information'
import { OrderBumps } from './order-bumps'
import { PlatePreview } from '@/components/store/plate-preview'
import { maskCpf, validatePayment, type CustomerErrors, type CustomerInfo } from '@/lib/checkout'
import type { OrderBumpId } from '@/lib/order-bumps'
import { couponRate, normalizeCoupon } from '@/lib/coupons'

type StepPaymentProps = {
  info: CustomerInfo
  onChange: (info: CustomerInfo) => void
  total: number
  onCardAttempted: () => void
  onSubmit: () => void
  loading?: boolean
  error?: string | null
  onBack?: () => void
  selectedBumps: string[]
  plates: { id: string; label: string; value: string }[]
  onPlateChange: (id: string, value: string) => void
  onToggleBump: (id: OrderBumpId) => void
  coupon: string | null
  onCouponChange: (code: string | null) => void
}

export function StepPayment({ info, onChange, total, onCardAttempted, onSubmit, loading, error, onBack, selectedBumps, onToggleBump, plates, onPlateChange, coupon, onCouponChange }: StepPaymentProps) {
  const [cardNotice, setCardNotice] = useState(false)
  const [errors, setErrors] = useState<CustomerErrors>({})

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const found = validatePayment(info)
    if (found.cpf) {
      setErrors(found)
      document.getElementById('cpf')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      document.getElementById('cpf')?.focus({ preventScroll: true })
      return
    }
    onSubmit()
  }

  return (
    <form
      id="checkout-form-step3"
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4"
    >
      <SectionCard number={3} id="pagamento-title" title="Pagamento" subtitle="Confirme seu CPF e escolha a forma de pagamento.">
      <Field
        id="cpf"
        label="CPF"
        inputMode="numeric"
        autoComplete="cpf"
        placeholder="000.000.000-00"
        value={info.cpf}
        onChange={(e) => {
          onChange({ ...info, cpf: maskCpf(e.target.value) })
          if (errors.cpf) setErrors((prev) => ({ ...prev, cpf: undefined }))
        }}
        error={errors.cpf}
      />
      {plates.length > 0 && (
        <div className="rounded-lg border border-success/30 bg-success/5 p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Gift className="size-5 shrink-0 text-success" aria-hidden="true" /> A PLACA É BRINDE! Qual nome vai nela?
          </p>
          <div className="mt-3 flex flex-col gap-4">
            {plates.map((p) => (
              <div key={p.id} className="min-w-0">
                <label htmlFor={`plate-${p.id}`} className="mb-1 block truncate text-xs text-muted-foreground">{p.label}</label>
                <input
                  id={`plate-${p.id}`}
                  value={p.value}
                  maxLength={7}
                  onChange={(e) => onPlateChange(p.id, e.target.value.replace(/[^a-zA-Z0-9À-ú ]/g, '').slice(0, 7))}
                  onFocus={(e) => {
                    const el = e.currentTarget
                    setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300)
                  }}
                  autoCapitalize="characters"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="done"
                  placeholder="Seu nome ou apelido (até 7 letras)"
                  className="h-11 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-base uppercase text-foreground placeholder:normal-case placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
                <div className="mx-auto mt-2 w-full max-w-[200px]"><PlatePreview text={p.value} /></div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-col gap-3">
        <div aria-current="true" className="flex min-w-0 items-center gap-3 rounded-lg border-2 border-foreground bg-card px-3 py-3.5">
          <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-foreground">
            <span className="size-2.5 rounded-full bg-foreground" />
          </span>
          <Image src="/payments/pix.svg" alt="" width={24} height={24} className="size-6 shrink-0" />
          <span className="min-w-0 flex-1 text-sm font-semibold text-foreground">
            Pix {cardNotice && <span className="ml-1 text-xs font-bold text-success">5% OFF</span>}
          </span>
          <span className="shrink-0 rounded-md bg-muted px-2 py-1 text-[11px] font-semibold text-foreground">Aprovação imediata</span>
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

      <CouponField coupon={coupon} onChange={onCouponChange} />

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
        'h-14 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary px-2 text-base font-bold text-primary-foreground transition-colors hover:bg-checkout-accent-hover disabled:opacity-70',
        className,
      )}
    >
      {loading ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Lock className="size-4" aria-hidden="true" />}
      {loading ? 'Gerando Pix...' : 'Efetuar pagamento'}
      
    </button>
  )
}

function CouponField({ coupon, onChange }: { coupon: string | null; onChange: (code: string | null) => void }) {
  const [code, setCode] = useState('')
  const [invalid, setInvalid] = useState(false)

  if (coupon) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg border border-success/30 bg-success/5 px-4 py-3">
        <p className="flex min-w-0 items-center gap-2 text-sm font-semibold text-foreground">
          <Ticket className="size-4 shrink-0 text-success" aria-hidden="true" />
          Cupom {coupon} aplicado: {Math.round(couponRate(coupon) * 100)}% OFF
        </p>
        <button type="button" onClick={() => onChange(null)} className="shrink-0 text-xs font-medium text-muted-foreground underline underline-offset-2">
          Remover
        </button>
      </div>
    )
  }

  const apply = () => {
    const normalized = normalizeCoupon(code)
    if (couponRate(normalized) > 0) {
      onChange(normalized)
      setInvalid(false)
    } else {
      setInvalid(true)
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="coupon" className="text-xs font-medium text-foreground">Cupom de desconto</label>
      <div className="flex gap-2">
        <input
          id="coupon"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase())
            setInvalid(false)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              apply()
            }
          }}
          maxLength={30}
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Digite seu cupom"
          aria-invalid={invalid || undefined}
          className="h-12 min-w-0 flex-1 rounded-md border border-input bg-background px-3.5 text-base uppercase text-foreground outline-none placeholder:normal-case placeholder:text-muted-foreground/60 focus:border-primary focus:ring-1 focus:ring-primary aria-invalid:border-destructive"
        />
        <button type="button" onClick={apply} className="h-12 shrink-0 rounded-md border-2 border-foreground px-4 text-sm font-bold text-foreground">
          Aplicar
        </button>
      </div>
      {invalid && <p className="text-xs text-destructive">Cupom inválido.</p>}
    </div>
  )
}
