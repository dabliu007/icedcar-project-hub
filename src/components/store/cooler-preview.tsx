import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Gift, Loader2, Sparkles, Truck } from 'lucide-react'
import { streamImage } from '@/lib/stream-image'
import { previewBaseColor, isBaseColor } from '@/lib/cooler-preview-prompt'
import { productContentQuery } from '@/lib/product-content.functions'
import { findCarPage, modelPhoto } from '@/lib/model-photo'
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
  const ai = useAiPreview({ brand, model, view, color })
  const showAi = !!ai.image && !ai.showReal

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="relative aspect-[16/10] bg-white md:aspect-[4/3]">
        {showAi ? (
          <img key={ai.image} src={ai.image!} alt={`Prévia gerada por IA do cooler ${carLabel}`} width={800} height={600} className="h-full w-full object-cover" />
        ) : (
          <img key={photo.src} src={photo.src} alt={photo.alt} width={800} height={600} className={photo.exact ? 'h-full w-full object-contain' : 'h-full w-full object-cover'} />
        )}
        {showAi && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white">
            <Sparkles className="size-3" aria-hidden="true" /> Prévia gerada por IA · ilustrativa
          </span>
        )}
        {ai.loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/75 text-center text-sm font-semibold text-ink backdrop-blur-[2px]" role="status">
            <Loader2 className="size-6 animate-spin text-cta" aria-hidden="true" />
            Criando a prévia do seu IcedCar…
            <span className="text-xs font-normal text-neutral-500">leva uns 20 segundos</span>
          </div>
        )}
        {!showAi && !photo.exact && (
          <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white">
            {model ? 'Imagem ilustrativa: o seu é feito com o seu modelo' : 'Exemplo de IcedCar'}
          </span>
        )}
      </div>

      <div className="p-4">
        <AiPreviewControls ai={ai} />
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
            <p className="text-[11px] text-neutral-500">{units > 1 ? `${units} coolers` : 'Frete grátis Brasil'}</p>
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

type AiInput = { brand: string; model: string; view: string; color: string }

export const COLOR_NOTICE =
  'Atenção: sua cor é personalizada e será desenvolvida pelos nossos profissionais. Esta é uma prévia padrão, na cor básica, apenas para efeitos visuais de como ficará o seu cooler.'

async function fetchPreview(input: AiInput): Promise<string> {
  let image = ''
  await streamImage('/api/cooler-preview', input, (src, isFinal) => {
    if (isFinal) image = src
  })
  return image
}

/**
 * AI preview of the chosen catalog model, side and base color (white or black), loaded as soon as all three are picked.
 * Each combination is generated once on the server and reused for every visitor; the plate name is shown apart.
 */
function useAiPreview({ brand, model, view, color }: AiInput) {
  const page = findCarPage(brand, model)
  const base = color.trim() ? previewBaseColor(color) : null
  const enabled = !!page && !!view && !!base
  const [showReal, setShowReal] = useState(false)
  const query = useQuery({
    queryKey: ['cooler-preview', page?.slug, view, base],
    queryFn: () => fetchPreview({ brand, model, view, color: base! }),
    enabled,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  })
  return {
    enabled,
    image: enabled ? query.data || undefined : undefined,
    loading: enabled && query.isFetching,
    failed: enabled && query.isError,
    notice: enabled && !isBaseColor(color),
    showReal,
    toggleReal: () => setShowReal((v) => !v),
  }
}

function AiPreviewControls({ ai }: { ai: ReturnType<typeof useAiPreview> }) {
  if (!ai.enabled) return null
  return (
    <div className="mb-3 space-y-2">
      {ai.notice && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-snug text-amber-900" role="note">
          {COLOR_NOTICE}
        </p>
      )}
      {ai.image && (
        <div className="flex items-center justify-between gap-3 rounded-lg bg-neutral-50 px-3 py-2 text-[11px] text-neutral-500">
          <span>A peça é feita à mão; detalhes podem variar da prévia.</span>
          <button type="button" onClick={ai.toggleReal} className="shrink-0 font-semibold text-ink underline underline-offset-2">
            {ai.showReal ? 'Ver prévia' : 'Ver foto real'}
          </button>
        </div>
      )}
      {ai.failed && <p className="text-center text-[11px] text-neutral-500">Prévia indisponível agora; mostrando a foto do produto.</p>}
    </div>
  )
}
