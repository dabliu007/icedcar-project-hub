import { Checkbox } from '@/components/ui/checkbox'
import { formatBRL } from '@/components/store/cart-context'
import { ORDER_BUMPS, type OrderBumpId } from '@/lib/order-bumps'
import { cn } from '@/lib/utils'
import cupImage from '@/assets/copo-termico-personalizado.png.asset.json'
import speakerImage from '@/assets/caixa-som-personalizada.png.asset.json'

export const ORDER_BUMP_IMAGES = {
  'copo-termico': cupImage.url,
  'caixa-som': speakerImage.url,
}

export function OrderBumps({ selected, onToggle, disabled }: {
  selected: string[]
  onToggle: (id: OrderBumpId) => void
  disabled?: boolean
}) {
  return (
    <section aria-label="Produtos adicionais" className="flex flex-col gap-3">
      <h3 className="text-sm font-bold text-foreground">Complete seu pedido</h3>
      {ORDER_BUMPS.map((product) => {
        const checked = selected.includes(product.id)
        const inputId = `bump-${product.id}`
        return (
          <div key={product.id} className={cn('overflow-hidden rounded-lg border-2 bg-card transition-colors', checked ? 'border-primary' : 'border-dashed border-border')}>
            <label htmlFor={inputId} className="flex cursor-pointer items-center gap-3 border-b border-border bg-muted/50 px-3 py-3">
              <Checkbox id={inputId} checked={checked} onCheckedChange={() => onToggle(product.id)} disabled={disabled} className="size-5" />
              <span className="text-sm font-semibold text-foreground">{checked ? 'Adicionado ao pedido' : 'Sim, quero adicionar!'}</span>
            </label>
            <label htmlFor={inputId} className="flex cursor-pointer items-center gap-3 p-3">
              <img src={ORDER_BUMP_IMAGES[product.id]} alt={product.title} width={72} height={72} loading="lazy" className="size-18 shrink-0 rounded-md bg-muted object-cover" />
              <div className="min-w-0">
                <p className="text-sm font-bold leading-snug text-foreground">{product.title}</p>
                <p className="mt-2 text-lg font-bold text-primary">+ {formatBRL(product.price)}</p>
              </div>
            </label>
          </div>
        )
      })}
    </section>
  )
}