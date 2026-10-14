'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Field } from './field'
import { StepActions } from './step-actions'
import {
  maskCpf,
  maskPhone,
  validateCustomer,
  type CustomerErrors,
  type CustomerInfo,
} from '@/lib/checkout'
import { formatCep } from '@/lib/shipping'

type StepInformationProps = {
  info: CustomerInfo
  onChange: (info: CustomerInfo) => void
  onBack: () => void
  onNext: () => void
}

type ViaCepResponse = { erro?: boolean; logradouro: string; bairro: string; localidade: string; uf: string }

export function StepInformation({ info, onChange, onBack, onNext }: StepInformationProps) {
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
    } catch {
      // Lookup is a convenience; the customer can still type the address manually.
    } finally {
      setLoadingCep(false)
    }
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const found = validateCustomer(info)
    setErrors(found)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus()
      return
    }
    onNext()
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <section aria-labelledby="contato-title" className="flex flex-col gap-4 rounded-md bg-card p-5 sm:p-7">
        <h2 id="contato-title" className="text-base font-semibold text-foreground">
          Contato
        </h2>
        <Field
          id="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="voce@email.com"
          value={info.email}
          onChange={(e) => update('email', e.target.value)}
          error={errors.email}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            id="phone"
            label="Celular (WhatsApp)"
            type="tel"
            autoComplete="tel-national"
            inputMode="tel"
            placeholder="(00) 00000-0000"
            value={info.phone}
            onChange={(e) => update('phone', maskPhone(e.target.value))}
            error={errors.phone}
          />
          <Field
            id="cpf"
            label="CPF"
            inputMode="numeric"
            placeholder="000.000.000-00"
            value={info.cpf}
            onChange={(e) => update('cpf', maskCpf(e.target.value))}
            error={errors.cpf}
          />
        </div>
      </section>

      <section aria-labelledby="entrega-title" className="flex flex-col gap-4 rounded-md bg-card p-5 sm:p-7">
        <h2 id="entrega-title" className="text-base font-semibold text-foreground">
          Endereço de entrega
        </h2>
        <Field
          id="name"
          label="Nome completo"
          autoComplete="name"
          value={info.name}
          onChange={(e) => update('name', e.target.value)}
          error={errors.name}
        />
        <div className="relative">
          <Field
            id="cep"
            label="CEP"
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="00000-000"
            value={info.cep}
            onChange={(e) => handleCep(e.target.value)}
            error={errors.cep}
          />
          {loadingCep && (
            <Loader2 className="absolute right-3.5 top-[34px] size-4 animate-spin text-neutral-400" aria-label="Buscando endereço" />
          )}
        </div>
        <Field
          id="street"
          label="Rua / Avenida"
          autoComplete="address-line1"
          value={info.street}
          onChange={(e) => update('street', e.target.value)}
          error={errors.street}
        />
        <div className="grid grid-cols-[2fr_3fr] gap-3">
          <Field
            id="number"
            label="Número"
            inputMode="numeric"
            value={info.number}
            onChange={(e) => update('number', e.target.value)}
            error={errors.number}
          />
          <Field
            id="complement"
            label="Complemento (opcional)"
            autoComplete="address-line2"
            value={info.complement}
            onChange={(e) => update('complement', e.target.value)}
          />
        </div>
        <Field
          id="district"
          label="Bairro"
          value={info.district}
          onChange={(e) => update('district', e.target.value)}
          error={errors.district}
        />
        <div className="grid grid-cols-[3fr_1fr] gap-3">
          <Field
            id="city"
            label="Cidade"
            autoComplete="address-level2"
            value={info.city}
            onChange={(e) => update('city', e.target.value)}
            error={errors.city}
          />
          <Field
            id="state"
            label="UF"
            autoComplete="address-level1"
            maxLength={2}
            value={info.state}
            onChange={(e) => update('state', e.target.value.toUpperCase())}
            error={errors.state}
          />
        </div>
      </section>

      <StepActions submitLabel="Continuar para o envio" backLabel="Voltar ao carrinho" onBack={onBack} />
    </form>
  )
}
