import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { streamImage } from '@/lib/stream-image'

const MAX_PER_VISIT = 1

// Identidade do lead: uma por navegador, guardada para sempre. O servidor usa
// esse id para garantir UMA personalização por lead e reaproveitar imagens iguais.
function getLeadId() {
  try {
    const key = 'icedcar-lead-id'
    let id = localStorage.getItem(key)
    if (!id) {
      id = crypto.randomUUID()
      localStorage.setItem(key, id)
    }
    return id
  } catch {
    return `v-${Date.now()}-${Math.random().toString(36).slice(2)}`
  }
}

type Props = { car: string; color: string; view: string; plate: string }

export function AiCoolerPreview({ car, color, view, plate }: Props) {
  const [image, setImage] = useState<string | null>(null)
  const [final, setFinal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [count, setCount] = useState(0)
  const ready = !!car && !!color
  const limitReached = count >= MAX_PER_VISIT

  async function generate() {
    if (!ready || loading || limitReached) return
    setLoading(true)
    setError(null)
    setFinal(false)
    setCount((c) => c + 1)
    try {
      await streamImage('/api/cooler-preview', { car, color, view, plate, leadId: getLeadId() }, (src, isFinal) => {
        setImage(src)
        setFinal(isFinal)
      })
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      setError(
        msg.includes('402') || msg.includes('429')
          ? 'Muitas prévias sendo geradas agora. Tente de novo em instantes.'
          : 'Não conseguimos gerar a prévia agora. Tente novamente.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-neutral-200 bg-white p-3">
      <button
        type="button"
        onClick={generate}
        disabled={!ready || loading || limitReached}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-cta text-sm font-semibold text-cta transition-colors hover:bg-cta/5 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Sparkles className="size-4" aria-hidden="true" />
        {loading ? 'Gerando sua prévia…' : 'Ver prévia realista'}
      </button>
      <p className="mt-1.5 text-center text-[11px] text-neutral-400">
        {!ready
          ? 'Escolha o carro e a cor para gerar a prévia.'
          : limitReached
            ? 'Você já gerou a sua prévia nesta visita.'
            : 'Leva cerca de 30 segundos.'}
      </p>
      <p className="mt-1 text-center text-[11px] leading-snug text-neutral-400">
        A prévia é gerada por I.A. — o modelo final é corrigido junto à nossa equipe de montagem pelo WhatsApp após a compra.
      </p>
      {error && <p role="alert" className="mt-2 text-center text-xs font-medium text-red-700">{error}</p>}
      {(image || loading) && (
        <div className="mt-3 overflow-hidden rounded-lg bg-neutral-100">
          {image ? (
            <img
              src={image}
              alt={`Prévia do IcedCar com ${car} ${color.toLowerCase()}`}
              className={cn('h-auto w-full transition-[filter] duration-500', final ? 'blur-0' : 'blur-2xl')}
            />
          ) : (
            <div className="flex aspect-square w-full animate-pulse items-center justify-center text-xs text-neutral-400">
              Criando a imagem…
            </div>
          )}
        </div>
      )}
      {image && final && (
        <p className="mt-1.5 text-center text-[11px] leading-snug text-neutral-400">
          IMAGEM FICTÍCIA GERADA POR INTELIGÊNCIA ARTIFICIAL APENAS PARA FINS ESTÉTICOS E VISUAIS DO CLIENTE.
        </p>
      )}
    </div>
  )
}
