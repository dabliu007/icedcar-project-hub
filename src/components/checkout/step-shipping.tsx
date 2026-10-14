'use client'

import { Truck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatBRL } from '@/components/store/cart-context'
import { CUSTOM_MODEL_EXTRA_DAYS, SHIPPING_OPTIONS, formatEta, type ShippingOptionId } from '@/lib/shipping'
import { StepActions } from './step-actions'

type StepShippingProps = {
  selectedId: ShippingOptionId
  extraDays: number
  onSelect: (id: ShippingOptionId) => void
  onBack: () => void
  onNext: () => void
}

export function StepShipping({ selectedId, extraDays, onSelect, onBack, onNext }: StepShippingProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onNext()
      }}
      className="flex flex-col gap-8"
    >
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-sm font-medium text-foreground">Opções de entrega</legend>
        <div className="divide-y divide-border overflow-hidden rounded-md bg-card">
          <div className="flex items-center gap-3 px-5 py-4 text-sm font-medium text-foreground"><Truck className="size-5 text-success" aria-hidden="true" /> Envio IcedCar</div>
          {SHIPPING_OPTIONS.map((option) => {
            const checked = option.id === selectedId
            return (
              <label
                key={option.id}
                className={cn(
                  'flex cursor-pointer items-center gap-3 px-4 py-4 transition-colors',
                  checked ? 'bg-primary/5' : 'hover:bg-muted',
                )}
              >
                <input
                  type="radio"
                  name="shipping"
                  value={option.id}
                  checked={checked}
                  onChange={() => onSelect(option.id)}
                  className="size-4 shrink-0 accent-primary"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-foreground">{option.name}</span>
                  <span className="block text-xs text-muted-foreground">{formatEta(option, extraDays)}</span>
                </span>
                <span className={cn('text-sm font-semibold', option.price === 0 ? 'text-success' : 'text-foreground')}>
                  {option.price === 0 ? 'Grátis' : formatBRL(option.price)}
                </span>
              </label>
            )
          })}
        </div>
        {extraDays > 0 && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            Seu modelo é sob medida, por isso os prazos já incluem +{CUSTOM_MODEL_EXTRA_DAYS} dias úteis de produção.
          </p>
        )}
      </fieldset>

      <div className="flex items-center justify-between rounded-md bg-card px-5 py-4 text-sm"><span>Frete</span><span className={SHIPPING_OPTIONS.find((option) => option.id === selectedId)?.price === 0 ? "font-semibold text-success" : "font-semibold text-foreground"}>{formatBRL(SHIPPING_OPTIONS.find((option) => option.id === selectedId)?.price ?? 0)}</span></div>

      <StepActions submitLabel="Continuar para o pagamento" backLabel="Voltar às informações" onBack={onBack} />
    </form>
  )
}
