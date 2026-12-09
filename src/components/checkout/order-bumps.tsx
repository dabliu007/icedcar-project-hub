import { Check, Plus, Sparkles } from 'lucide-react'
import { formatBRL } from '@/components/store/cart-context'
import { ORDER_BUMPS, type OrderBumpId } from '@/lib/order-bumps'
import { cn } from '@/lib/utils'
import cupImage from '@/assets/copo-termico-personalizado.png.asset.json'
import speakerImage from '@/assets/caixa-som-personalizada.png.asset.json'

export const ORDER_BUMP_IMAGES = {
  'copo-termico': cupImage.url,
  'caixa-som': speakerImage.url,
}

/**
 * Ofertas de 1 clique logo antes do botão de pagar (padrão dos checkouts de alta conversão).
 * Catálogo e preços vêm de src/lib/order-bumps.ts, o mesmo que o /api/pix valida.
 */
export function OrderBumps({ selected, onToggle, disabled }: {
  selected: string[]
  onToggle: (id: OrderBumpId) => void
  disabled?: boolean
}) {
  return (
    <section aria-labelledby="order-bumps-title" className="flex flex-col gap-3">
      <h3 id="order-bumps-title" className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-foreground">
        <Sparkles className="size-4 text-checkout-star" aria-hidden="true" /> Aproveite e leve junto
      </h3>
      {ORDER_BUMPS.map((product) => {
        const checked = selected.includes(product.id)
        return (
          <button
            key={product.id}
            type="button"
            role="checkbox"
            aria-checked={checked}
            disabled={disabled}
            onClick={() => onToggle(product.id)}
            className={cn(
              'group relative overflow-hidden rounded-xl border-2 text-left transition disabled:opacity-60',
              checked ? 'border-success bg-success/5 shadow-sm' : 'border-dashed border-primary/60 bg-card hover:border-primary hover:bg-primary/[0.03]',
            )}
          >
            <span className={cn('flex items-center gap-2 px-3 py-2 text-xs font-extrabold uppercase tracking-wide', checked ? 'bg-success text-white' : 'bg-primary/10 text-primary')}>
              <span className={cn('flex size-5 shrink-0 items-center justify-center rounded border-2', checked ? 'border-white bg-white text-success' : 'border-primary bg-card')}>
                {checked && <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />}
              </span>
              {checked ? 'Adicionado ao seu pedido' : 'Sim! Quero adicionar ao meu pedido'}
            </span>
            <span className="flex items-center gap-3 p-3">
              <img src={ORDER_BUMP_IMAGES[product.id]} alt="" width={72} height={72} loading="lazy" className="size-18 shrink-0 rounded-lg bg-muted object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold leading-snug text-foreground">{product.title}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">Vai junto no mesmo pedido, sem preencher nada de novo.</span>
                <span className="mt-1.5 flex items-center gap-2">
                  <span className="text-lg font-extrabold text-foreground">+ {formatBRL(product.price)}</span>
                </span>
              </span>
              {!checked && (
                <span aria-hidden="true" className="hidden size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition group-hover:scale-105 sm:flex">
                  <Plus className="size-5" />
                </span>
              )}
            </span>
          </button>
        )
      })}
    </section>
  )
}
