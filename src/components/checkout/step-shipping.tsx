'use client'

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
        <legend className="mb-3 text-lg font-semibold text-ink">Forma de envio</legend>
        <div className="divide-y divide-neutral-200 overflow-hidden rounded-lg border border-neutral-200">
          {SHIPPING_OPTIONS.map((option) => {
            const checked = option.id === selectedId
            return (
              <label
                key={option.id}
                className={cn(
                  'flex cursor-pointer items-center gap-3 px-4 py-4 transition-colors',
                  checked ? 'bg-cta/5' : 'hover:bg-neutral-50',
                )}
              >
                <input
                  type="radio"
                  name="shipping"
                  value={option.id}
                  checked={checked}
                  onChange={() => onSelect(option.id)}
                  className="size-4 shrink-0 accent-cta"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink">{option.name}</span>
                  <span className="block text-xs text-neutral-500">{formatEta(option, extraDays)}</span>
                </span>
                <span className={cn('text-sm font-semibold', option.price === 0 ? 'text-success' : 'text-ink')}>
                  {option.price === 0 ? 'Grátis' : formatBRL(option.price)}
                </span>
              </label>
            )
          })}
        </div>
        {extraDays > 0 && (
          <p className="text-xs leading-relaxed text-neutral-500">
            Seu modelo é sob medida, por isso os prazos já incluem +{CUSTOM_MODEL_EXTRA_DAYS} dias úteis de produção.
          </p>
        )}
      </fieldset>

      <StepActions submitLabel="Continuar para o pagamento" backLabel="Voltar às informações" onBack={onBack} />
    </form>
  )
}
