'use client'

import { useState } from 'react'
import { CreditCard, Gift, Loader2, Lock, MessageCircle, ShieldCheck } from 'lucide-react'
import Image from '@/lib/shims/image'
import { cn } from '@/lib/utils'
import { Field } from './field'
import { SectionCard } from './section-card'
import { BackButton } from './step-information'
import { OrderBumps } from './order-bumps'
import { CouponField } from './coupon-field'
import { Button } from '@/components/ui/button'
import { maskCpf, validatePayment, type CustomerErrors, type CustomerInfo } from '@/lib/checkout'
import type { OrderBumpId } from '@/lib/order-bumps'
import { usePricing } from '@/lib/pricing'
import { LIQUIDA_PIX_ONLY_NOTICE } from '@/lib/liquida-natal'
import { BANK_PAYMENT_RESTRICTION_NOTICE } from '@/lib/payment-restrictions'
import { cleanPlate, PLATE_MAX_LENGTH } from '@/lib/plate'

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
  const { discount } = usePricing()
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
      <p className="-mt-2 text-xs text-muted-foreground">Seu CPF é necessário para geração do Pedido.</p>
      {plates.length > 0 && (
        <div className="rounded-lg border border-success/30 bg-success/5 p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Gift className="size-5 shrink-0 text-success" aria-hidden="true" /> A PLACA É BRINDE! Deixe seu nome no seu IcedCar.</p><p className="mt-2 text-xs text-muted-foreground">Escolha um nome ou apelido de até {PLATE_MAX_LENGTH} caracteres para cada placa, sem custo adicional.</p><p className="mt-2 mb-3 text-xs text-muted-foreground">🎄 Liquida Natal: compras durante a campanha ganham um copo personalizado de brinde com a marca do seu carro e o nome da placa.
          </p>
          <div className="mt-3 flex flex-col gap-4">
            {plates.map((p) => (
              <div key={p.id} className="min-w-0">
                <label htmlFor={`plate-${p.id}`} className="mb-1 block truncate text-xs text-muted-foreground">{p.label}</label>
                <input
                  id={`plate-${p.id}`}
                  value={p.value}
                  maxLength={PLATE_MAX_LENGTH}
                  onChange={(e) => onPlateChange(p.id, cleanPlate(e.target.value))}
                  placeholder={`Seu nome ou apelido (até ${PLATE_MAX_LENGTH} caracteres)`}
                  className="h-11 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-base uppercase text-foreground placeholder:normal-case placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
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
            Pix <span className="ml-1 rounded bg-success/10 px-1.5 py-0.5 text-xs font-bold text-success">{discount}% OFF</span>
          </span>
          <span className="shrink-0 rounded-md bg-checkout-dark px-2 py-1 text-[10px] font-bold uppercase text-checkout-dark-foreground">Aprovação imediata</span>
        </div>
        <p className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm font-semibold text-destructive">
          {BANK_PAYMENT_RESTRICTION_NOTICE}
        </p>
        <Button variant="ghost"
          type="button"
          onClick={() => {
            setCardNotice(true)
            document.getElementById('card-notice')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
          }}
          aria-describedby="card-notice"
          className="flex min-w-0 items-center gap-3 rounded-lg border border-dashed border-border bg-card px-3 py-3.5 text-left"
        >
          <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-2 border-input" />
          <CreditCard className="size-6 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="min-w-0 flex-1 text-sm font-semibold text-muted-foreground">Cartão de crédito</span>
          <span className="shrink-0 rounded-md bg-secondary px-2 py-1 text-[10px] font-bold uppercase text-secondary-foreground">Indisponível</span>
        </Button>
        <p
          id="card-notice"
          className={cn(
            'rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive transition-shadow',
            cardNotice && 'ring-2 ring-destructive/30',
          )}
        >
          {LIQUIDA_PIX_ONLY_NOTICE}
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <CouponField value={coupon} onChange={onCouponChange} />

      <OrderBumps selected={selectedBumps} onToggle={onToggleBump} disabled={loading} />

      <div className="flex gap-3 rounded-lg border border-success/30 bg-success/5 p-4">
        <MessageCircle className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
        <p className="min-w-0 text-sm leading-6 text-foreground">
          <span className="font-bold text-success">Acompanhe a montagem pelo WhatsApp.</span> Após a confirmação do pagamento, nossa equipe combina os detalhes da personalização com você e compartilha o andamento da montagem. Seu cooler só é enviado após sua aprovação.
        </p>
      </div>

      <div className="flex gap-3">
        {onBack && <BackButton onClick={onBack} />}
        <SubmitButton total={total} loading={loading} className="flex min-w-0 flex-1" />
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
    <Button variant="ghost"
      type="submit"
      form={formId}
      disabled={loading}
      aria-busy={loading}
      className={cn(
        'h-14 w-full items-center justify-center gap-2 whitespace-normal rounded-lg bg-primary px-2 text-[13px] font-bold uppercase text-primary-foreground shadow-sm transition-colors hover:bg-checkout-accent-hover disabled:opacity-70',
        className,
      )}
    >
      {loading ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Lock className="size-4" aria-hidden="true" />}
      {loading ? 'Gerando Pix...' : 'Efetuar pagamento'}
      
    </Button>
  )
}
