import { useQuery } from '@tanstack/react-query'
import { Gift, Truck } from 'lucide-react'
import { productContentQuery } from '@/lib/product-content.functions'
import { modelPhoto } from '@/lib/model-photo'
import { formatBRL } from './cart-context'

type Props = {
  brand: string
  model: string
  view: string
  color: string
  plate: string
  units: number
  total: number
  compareAt: number
  discount: number
}

/** Live summary of what the customer is building: model photo, chosen side and color, plate name and price. */
export function CoolerPreview({ brand, model, view, color, plate, units, total, compareAt, discount }: Props) {
  const { data: content } = useQuery(productContentQuery())
  const photo = modelPhoto(content, brand, model, view)
  const name = plate.trim().toUpperCase()
  const carLabel = model ? `${brand === 'Outra' ? '' : `${brand} `}${model}` : 'Escolha o seu carro'

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="relative aspect-[16/10] bg-white md:aspect-[4/3]">
        <img key={photo.src} src={photo.src} alt={photo.alt} width={800} height={600} className={photo.exact ? 'h-full w-full object-contain' : 'h-full w-full object-cover'} />
        {!photo.exact && (
          <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white">
            {model ? 'Imagem ilustrativa: o seu é feito com o seu modelo' : 'Exemplo de IcedCar'}
          </span>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-base font-bold leading-tight text-ink">{carLabel}</p>
            <p className="mt-1 text-xs text-neutral-500">
              {[view && `Parte ${view.toLowerCase()}`, color && `Cor ${color.toLowerCase()}`].filter(Boolean).join(' · ') || 'Frente ou traseira, na cor do seu carro'}
            </p>
          </div>
          <div className="w-28 shrink-0" aria-label={`Placa: ${name || 'SEU NOME'}`} role="img">
            <div className="overflow-hidden rounded-md border-2 border-neutral-800 bg-white shadow">
              <div className="bg-[#1c3f94] py-px text-center text-[7px] font-bold tracking-[0.3em] text-white">BRASIL</div>
              <p className={`truncate px-1 py-0.5 text-center font-mono text-base font-black tracking-[0.1em] ${name ? 'text-neutral-900' : 'text-neutral-300'}`}>
                {name || 'SEU NOME'}
              </p>
            </div>
            <p className="mt-0.5 text-center text-[10px] text-neutral-400">sua placa</p>
          </div>
        </div>
        <div className="mt-3 flex items-end justify-between gap-3 border-t border-neutral-100 pt-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-xs text-neutral-400 line-through">{formatBRL(compareAt * units)}</span>
              <span className="text-[11px] font-bold text-success">{discount}% OFF</span>
            </div>
            <p className="text-2xl font-extrabold tracking-tight text-ink">{formatBRL(total)}</p>
            <p className="text-[11px] text-neutral-500">no Pix{units > 1 ? ` · ${units} coolers` : ''}</p>
          </div>
          <ul className="space-y-1 text-right text-[11px] font-medium text-success">
            <li className="flex items-center justify-end gap-1"><Truck className="size-3.5" aria-hidden="true" /> Frete grátis</li>
            <li className="flex items-center justify-end gap-1"><Gift className="size-3.5" aria-hidden="true" /> Placa de brinde</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
