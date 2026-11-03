'use client'

import { useState } from 'react'
import { ArrowRight, Loader2, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Field } from './field'
import { SectionCard } from './section-card'
import {
  maskPhone,
  validateDelivery,
  validateIdentification,
  type CustomerErrors,
  type CustomerInfo,
} from '@/lib/checkout'
import { formatCep } from '@/lib/shipping'

type StepProps = {
  info: CustomerInfo
  onChange: (info: CustomerInfo) => void
}

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="h-14 w-[38%] shrink-0 rounded-lg border border-border bg-card text-base font-semibold text-foreground">
      Voltar
    </button>
  )
}

export function ContinueButton({ formId, label, className }: { formId: string; label: string; className?: string }) {
  return (
    <button
      type="submit"
      form={formId}
      className={cn(
        'h-14 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-base font-bold text-primary-foreground shadow-sm transition-colors hover:bg-checkout-accent-hover',
        className,
      )}
    >
      {label}
      <ArrowRight className="size-5" aria-hidden="true" />
    </button>
  )
}

function focusFirstError(errors: CustomerErrors) {
  const firstInvalid = Object.keys(errors)[0]
  if (!firstInvalid) return false
  const el = document.getElementById(firstInvalid)
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  el?.focus({ preventScroll: true })
  return true
}

export function StepIdentification({ info, onChange, onValid }: StepProps & { onValid: () => void; recoveryConsent: boolean; onRecoveryConsent: (value: boolean) => void }) {
  const [errors, setErrors] = useState<CustomerErrors>({})

  const update = (field: keyof CustomerInfo, value: string) => {
    onChange({ ...info, [field]: value })
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const found = validateIdentification(info)
    setErrors(found)
    if (focusFirstError(found)) return
    onValid()
  }

  return (
    <form id="checkout-form-step1" onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <SectionCard number={1} id="identificacao-title" title="Seus dados" subtitle="Leva menos de 1 minuto.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="name" label="Nome completo" autoComplete="name" autoCapitalize="words" enterKeyHint="next" placeholder="Ex.: João Silva" value={info.name} onChange={(e) => update('name', e.target.value)} error={errors.name} />
          <Field id="phone" label="WhatsApp com DDD" type="tel" autoComplete="tel-national" inputMode="tel" enterKeyHint="next" placeholder="(00) 00000-0000" value={info.phone} onChange={(e) => update('phone', maskPhone(e.target.value))} error={errors.phone} />
          <Field id="email" label="E-mail" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" enterKeyHint="next" placeholder="seu@email.com" className="sm:col-span-2" value={info.email} onChange={(e) => update('email', e.target.value)} error={errors.email} />
        </div>
      </SectionCard>
    </form>
  )
}

type ViaCepResponse = { erro?: boolean; logradouro: string; bairro: string; localidade: string; uf: string }

export function StepDelivery({
  info,
  onChange,
  onValid,
  shipping,
  onBack,
  locked = false,
}: StepProps & { onValid: () => void; shipping: React.ReactNode; onBack?: () => void; locked?: boolean }) {
  const [errors, setErrors] = useState<CustomerErrors>({})
  const [loadingCep, setLoadingCep] = useState(false)

  const update = (field: keyof CustomerInfo, value: string) => {
    onChange({ ...info, [field]: value })
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleCep = async (raw: string) => {
    const cep = formatCep(raw)
    const next = { ...info, cep }
    onChange(next)
    const digits = cep.replace(/\D/g, '')
    if (digits.length !== 8) return

    setLoadingCep(true)
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`)
      const data: ViaCepResponse = await res.json()
      if (data.erro) {
        setErrors((prev) => ({ ...prev, cep: 'CEP não encontrado' }))
        return
      }
      onChange({
        ...next,
        street: data.logradouro || next.street,
        district: data.bairro || next.district,
        city: data.localidade || next.city,
        state: data.uf || next.state,
      })
      setErrors((prev) => ({ ...prev, cep: undefined, street: undefined, district: undefined, city: undefined, state: undefined }))
      document.getElementById('number')?.focus()
    } catch {
      // Lookup is a convenience; the customer can still type the address manually.
    } finally {
      setLoadingCep(false)
    }
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const found = validateDelivery(info)
    setErrors(found)
    if (focusFirstError(found)) return
    onValid()
  }

  return (
    <form id="checkout-form-step2" onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <SectionCard number={2} id="entrega-title" title="Entrega" subtitle={locked ? 'Preencha seus dados de identificação acima para liberar a entrega.' : 'Informe o endereço de entrega.'}>
        <fieldset disabled={locked} aria-disabled={locked} className={cn('flex min-w-0 flex-col gap-4', locked && 'pointer-events-none select-none opacity-50')}>
        <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-[150px_minmax(0,1fr)_90px_minmax(0,1fr)]">
          <div className="relative col-span-2 sm:col-span-1">
            <Field id="cep" label="CEP" inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" value={info.cep} onChange={(e) => handleCep(e.target.value)} error={errors.cep} />
            <span className="pointer-events-none absolute right-3 top-[38px] text-primary">
              {loadingCep ? <Loader2 className="size-4 animate-spin" aria-label="Buscando endereço" /> : <Search className="size-4" aria-hidden="true" />}
            </span>
          </div>
          <Field id="street" label="Endereço" autoComplete="address-line1" placeholder="Rua, Avenida, etc." className="col-span-2 sm:col-span-1" value={info.street} onChange={(e) => update('street', e.target.value)} error={errors.street} />
          <Field id="number" label="Número" inputMode="numeric" placeholder="123" value={info.number} onChange={(e) => update('number', e.target.value)} error={errors.number} />
          <Field id="complement" label="Complemento (opcional)" autoComplete="address-line2" placeholder="Apto, bloco, etc." value={info.complement} onChange={(e) => update('complement', e.target.value)} />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_88px] gap-x-3 gap-y-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_160px]">
          <Field id="district" label="Bairro" placeholder="Seu bairro" className="col-span-2 sm:col-span-1" value={info.district} onChange={(e) => update('district', e.target.value)} error={errors.district} />
          <Field id="city" label="Cidade" autoComplete="address-level2" placeholder="Sua cidade" value={info.city} onChange={(e) => update('city', e.target.value)} error={errors.city} />
          <Field id="state" label="Estado" autoComplete="address-level1" placeholder="UF" maxLength={2} value={info.state} onChange={(e) => update('state', e.target.value.toUpperCase())} error={errors.state} />
        </div>
        {info.cep.replace(/\D/g, '').length === 8 ? (
          shipping
        ) : (
          <p className="rounded-lg border border-border bg-muted px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            Digite seu CEP acima para ver as opções de frete.
          </p>
        )}
        <div className="flex gap-3">
          {onBack && <BackButton onClick={onBack} />}
          <ContinueButton formId="checkout-form-step2" label="Ir para Pagamento" className="flex" />
        </div>
        </fieldset>
      </SectionCard>
    </form>
  )
}
