import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { COMPARE_AT, KITS } from '@/lib/pricing'
import { formatBRL } from './cart-context'

/** Escolha de quantidade (1, 2 ou 3 unidades) com o preço de cada kit. */
export function KitSelector({ value, onChange, compact }: { value: number; onChange: (units: number) => void; compact?: boolean }) {
  // Só existe 1 unidade à venda: nada para escolher.
  if (KITS.length < 2) return null
  if (compact) return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-semibold text-foreground">Escolha seu kit</legend>
      <div className="grid grid-cols-3 gap-2">
        {KITS.map((kit) => {
          const selected = value === kit.units
          const off = Math.round((1 - kit.total / (COMPARE_AT * kit.units)) * 100)
          return (
            <button
              key={kit.units}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(kit.units)}
              className={cn(
                'relative flex min-w-0 flex-col items-center rounded-xl border bg-background px-1 pb-2.5 pt-4 text-center transition-all',
                selected ? 'border-cta bg-cta/5 ring-1 ring-cta' : 'border-border hover:border-muted-foreground',
              )}
            >
              {kit.units === 2 && <span className="absolute -top-2 rounded-full bg-cta px-2 py-0.5 text-[9px] font-bold uppercase text-primary-foreground">Mais vendido</span>}
              <span className="text-xs font-semibold text-foreground">{kit.units} {kit.units === 1 ? 'unidade' : 'unidades'}</span>
              <span className="mt-1 text-[10px] text-muted-foreground line-through">{formatBRL(COMPARE_AT * kit.units)}</span>
              <span className="text-sm font-extrabold text-foreground">{formatBRL(kit.total)}</span>
              <span className="mt-1 rounded bg-success/10 px-1.5 py-0.5 text-[10px] font-bold text-success">{off}% OFF</span>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-semibold text-foreground">Escolha seu kit e economize:</legend>
      <div className="space-y-2">
        {KITS.map((kit) => {
          const selected = value === kit.units
          const off = Math.round((1 - kit.total / (COMPARE_AT * kit.units)) * 100)
          return (
            <button
              key={kit.units}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(kit.units)}
              className={cn(
                'flex w-full min-w-0 items-center gap-3 rounded-xl border bg-background px-3 py-2.5 text-left transition-colors',
                selected ? 'border-cta ring-1 ring-cta' : 'border-border hover:border-muted-foreground',
              )}
            >
              <span className={cn('flex size-5 shrink-0 items-center justify-center rounded-full border-2', selected ? 'border-cta bg-cta text-primary-foreground' : 'border-muted-foreground/50')} aria-hidden="true">
                {selected && <Check className="size-3" strokeWidth={3} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-1.5 text-sm text-foreground">
                  {kit.units} {kit.units === 1 ? 'Unidade' : 'Unidades'}
                  {kit.units === 2 && <span className="rounded-full bg-cta px-2 py-0.5 text-[10px] font-bold text-primary-foreground">Mais vendido</span>}
                </span>
                <span className="block text-xs text-muted-foreground line-through">{formatBRL(COMPARE_AT * kit.units)}</span>
                <span className="block text-base font-bold text-foreground">{formatBRL(kit.total)}</span>

              </span>
              <span className="shrink-0 rounded-md bg-success/10 px-2 py-1 text-xs font-bold text-success">{off}% OFF</span>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

/** Abas "Cooler 1 / 2 / 3" para personalizar cada unidade do kit. */
export function UnitTabs({ count, active, done, onSelect }: { count: number; active: number; done: boolean[]; onSelect: (i: number) => void }) {
  if (count < 2) return null
  return (
    <div className="mb-4 grid gap-2" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }} role="tablist">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={active === i}
          onClick={() => onSelect(i)}
          className={cn(
            'flex h-10 min-w-0 items-center justify-center gap-1 rounded-lg border text-sm font-semibold transition-colors',
            active === i ? 'border-cta bg-cta/5 text-cta' : 'border-border bg-background text-foreground',
          )}
        >
          {done[i] && <Check className="size-3.5 text-success" strokeWidth={3} aria-hidden="true" />}Cooler {i + 1}
        </button>
      ))}
    </div>
  )
}
