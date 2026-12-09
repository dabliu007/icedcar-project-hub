'use client'

import { cn } from '@/lib/utils'
import { formatBRL } from '@/components/store/cart-context'
import { CUSTOM_MODEL_EXTRA_DAYS, SHIPPING_OPTIONS, formatEta, type ShippingOptionId } from '@/lib/shipping'

type StepShippingProps = {
  selectedId: ShippingOptionId
  extraDays: number
  onSelect: (id: ShippingOptionId) => void
}

export function StepShipping({ selectedId, extraDays, onSelect }: StepShippingProps) {
  return (
    <fieldset className="mt-2 flex flex-col gap-3">
      <legend className="mb-3">
        <span className="block text-base font-bold text-foreground">Opções de frete</span>
        <span className="block text-xs text-muted-foreground">Selecione a forma de entrega para o seu pedido.</span>
      </legend>
      {SHIPPING_OPTIONS.map((option) => {
        const checked = option.id === selectedId
        return (
          <label
            key={option.id}
            className={cn(
              'flex cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-3.5 transition-colors',
              checked ? 'border-success bg-success/[0.04]' : 'border-border hover:bg-muted',
            )}
          >
            <input type="radio" name="shipping" value={option.id} checked={checked} onChange={() => onSelect(option.id)} className="size-5 shrink-0 accent-success" />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-foreground">{option.name}</span>
                <span className="inline-flex items-center rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                  {option.carrier}
                </span>
                {option.highlight && (
                  <span className="rounded bg-checkout-dark px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-checkout-dark-foreground">{option.highlight}</span>
                )}
              </span>
              <span className="block text-xs text-muted-foreground">{formatEta(option, extraDays)}</span>
            </span>
            <span className={cn('shrink-0 text-base font-bold', option.price === 0 ? 'text-success' : 'text-foreground')}>
              {option.price === 0 ? 'Grátis' : formatBRL(option.price)}
            </span>
          </label>
        )
      })}
      {extraDays > 0 && (
        <p className="text-xs leading-relaxed text-muted-foreground">
          Seu modelo é sob medida, por isso os prazos já incluem +{CUSTOM_MODEL_EXTRA_DAYS} dias úteis de produção.
        </p>
      )}
    </fieldset>
  )
}
