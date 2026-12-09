'use client'

import { useState } from 'react'
import { CreditCard, Gift, Loader2, Lock, MessageCircle, ShieldCheck, Zap } from 'lucide-react'
import Image from '@/lib/shims/image'
import { cn } from '@/lib/utils'
import { Field } from './field'
import { SectionCard } from './section-card'
import { BackButton } from './step-information'
import { OrderBumps } from './order-bumps'
import { Button } from '@/components/ui/button'
import { formatBRL } from '@/components/store/cart-context'
import { maskCpf, validatePayment, type CustomerErrors, type CustomerInfo } from '@/lib/checkout'
import type { OrderBumpId } from '@/lib/order-bumps'
import { usePricing } from '@/lib/pricing'
import { LIQUIDA_PIX_ONLY_NOTICE } from '@/lib/liquida-natal'
import { BANK_PAYMENT_RESTRICTION_NOTICE } from '@/lib/payment-restrictions'
import { cleanPlate, PLATE_MAX_LENGTH } from '@/lib/plate'
import pagarMeSeal from '@/assets/pagar-me-checkout-seguro.webp.asset.json'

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
  /** O cupom fica no resumo do pedido; mantidos aqui para quem renderiza a etapa isolada. */
  coupon: string | null
  onCouponChange: (code: string | null) => void
}

const PIX_STEPS = ['Clique em “Finalizar compra” para gerar o código', 'Abra o app do seu banco e escolha Pix copia e cola', 'Pagou, aprovou: confirmação na hora']

export function StepPayment({ info, onChange, total, onSubmit, loading, error, onBack, selectedBumps, onToggleBump, plates, onPlateChange }: StepPaymentProps) {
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
    <form id="checkout-form-step3" onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <SectionCard number={3} id="pagamento-title" title="Pagamento" subtitle="Último passo: confirme o CPF e finalize.">
        <div>
          <Field
            id="cpf"
            label="CPF (necessário para emitir o pedido)"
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
        </div>

        <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Forma de pagamento">
          <div role="radio" aria-checked="true" className="overflow-hidden rounded-xl border-2 border-success bg-success/[0.04]">
            <div className="flex min-w-0 items-center gap-3 px-3.5 py-3.5">
              <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-success">
                <span className="size-2.5 rounded-full bg-success" />
              </span>
              <Image src="/payments/pix.svg" alt="" width={24} height={24} className="size-6 shrink-0" />
              <span className="min-w-0 flex-1 text-sm font-extrabold text-foreground">
                Pix
                {discount > 0 && <span className="ml-1.5 rounded bg-success px-1.5 py-0.5 text-[11px] font-extrabold text-white">{discount}% OFF</span>}
              </span>
              <span className="flex shrink-0 items-center gap-1 rounded-md bg-checkout-dark px-2 py-1 text-[10px] font-bold uppercase text-checkout-dark-foreground">
                <Zap className="size-3" aria-hidden="true" /> Aprovação imediata
              </span>
            </div>
            <ol className="flex flex-col gap-1.5 border-t border-success/20 px-4 py-3 text-xs text-foreground">
              {PIX_STEPS.map((text, i) => (
                <li key={text} className="flex items-center gap-2">
                  <span className="flex size-4.5 shrink-0 items-center justify-center rounded-full bg-success/15 text-[10px] font-extrabold text-success">{i + 1}</span>
                  {text}
                </li>
              ))}
            </ol>
          </div>
          <Button variant="ghost"
            type="button"
            role="radio"
            aria-checked="false"
            onClick={() => {
              setCardNotice(true)
              document.getElementById('card-notice')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
            }}
            aria-describedby="card-notice"
            className="flex h-auto min-w-0 items-center gap-3 rounded-xl border border-dashed border-border bg-card px-3.5 py-3 text-left"
          >
            <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-2 border-input" />
            <CreditCard className="size-6 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="min-w-0 flex-1 text-sm font-semibold text-muted-foreground">Cartão de crédito</span>
            <span className="shrink-0 rounded-md bg-secondary px-2 py-1 text-[10px] font-bold uppercase text-secondary-foreground">Indisponível</span>
          </Button>
          <p
            id="card-notice"
            className={cn(
              'rounded-lg border border-amber-300/60 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900 transition-shadow',
              cardNotice && 'ring-2 ring-amber-400/60',
            )}
          >
            {LIQUIDA_PIX_ONLY_NOTICE.replace(/^🎄\s*/u, '').replace('A Liquida Natal é válida', 'Esta oferta é válida')}
          </p>
          <p className="rounded-lg border border-destructive/20 bg-destructive/5 px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-destructive">
            {BANK_PAYMENT_RESTRICTION_NOTICE}
          </p>
        </div>

        {plates.length > 0 && (
          <div className="rounded-xl border border-success/30 bg-success/5 p-4">
            <p className="flex items-center gap-2 text-sm font-extrabold text-foreground">
              <Gift className="size-5 shrink-0 text-success" aria-hidden="true" /> A placa com seu nome é brinde!
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Confira o nome ou apelido de até {PLATE_MAX_LENGTH} caracteres, sem custo. Nesta oferta você ainda ganha um copo personalizado com a marca do seu carro e o nome da placa.
            </p>
            <div className="mt-3 flex flex-col gap-3">
              {plates.map((p) => (
                <div key={p.id} className="min-w-0">
                  <label htmlFor={`plate-${p.id}`} className="mb-1 block truncate text-xs font-medium text-foreground">{p.label}</label>
                  <input
                    id={`plate-${p.id}`}
                    value={p.value}
                    maxLength={PLATE_MAX_LENGTH}
                    onChange={(e) => onPlateChange(p.id, cleanPlate(e.target.value))}
                    placeholder={`Seu nome ou apelido (até ${PLATE_MAX_LENGTH} caracteres)`}
                    className="h-11 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-base font-bold uppercase tracking-wider text-foreground placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <OrderBumps selected={selectedBumps} onToggle={onToggleBump} disabled={loading} />

        {error && (
          <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-3 border-t border-border pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-bold text-foreground">Total a pagar</span>
            <span className="text-2xl font-extrabold tracking-tight text-foreground">{formatBRL(total)}</span>
          </div>
          <div className="flex gap-3">
            {onBack && <BackButton onClick={onBack} />}
            <SubmitButton total={total} loading={loading} className="flex min-w-0 flex-1" />
          </div>
          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 shrink-0 text-success" aria-hidden="true" />
            Pagamento processado com segurança. Seus dados não são armazenados.
          </p>
          <img src={pagarMeSeal.url} alt="Checkout seguro Pagar.me" width={220} height={60} loading="lazy" className="mx-auto h-auto w-44 opacity-90" />
        </div>

        <div className="flex gap-3 rounded-xl bg-muted p-3.5">
          <MessageCircle className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
          <p className="min-w-0 text-xs leading-relaxed text-foreground">
            <span className="font-bold">Acompanhe a montagem pelo WhatsApp.</span> Após a confirmação do pagamento, nossa equipe combina os detalhes da personalização com você. Seu cooler só é enviado após sua aprovação.
          </p>
        </div>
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
      aria-label={loading ? 'Gerando Pix' : `Finalizar compra de ${formatBRL(total)}`}
      className={cn(
        'h-15 w-full items-center justify-center gap-2 whitespace-normal rounded-xl bg-success px-3 text-base font-extrabold uppercase tracking-wide text-white shadow-lg shadow-success/25 transition hover:bg-success hover:text-white hover:brightness-95 active:scale-[0.99] disabled:opacity-70',
        className,
      )}
    >
      {loading ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Lock className="size-4.5" aria-hidden="true" />}
      {loading ? 'Gerando Pix...' : 'Finalizar compra'}
    </Button>
  )
}
