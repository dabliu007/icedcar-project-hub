import { useState, type FormEvent } from 'react'
import { Check, Clock, ExternalLink, Loader2, PackageCheck, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { isValidCpf, maskCpf } from '@/lib/checkout'
import { SHIPPING_STATUSES } from '@/lib/admin-rules'
import { carrierTrackingUrl, shippingLabel } from '@/lib/order-tracking'
import { buildRecordedTimeline } from '@/lib/delivery-timeline'

const inputClass =
  'h-12 w-full min-w-0 rounded-md border border-input bg-background px-3.5 text-base text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-cta focus:ring-1 focus:ring-cta aria-invalid:border-destructive aria-invalid:ring-destructive'

type OrderStatus = { orderRef: string; purchaseAt: number | null; shippingStatus: string; shippingUpdatedAt: number | null; trackingCode: string }
const fmtDate = (ms: number) => new Date(ms).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })

// Shows the order's real shipping status as registered by the team, plus the carrier code once it was posted.
export function OrderTracking() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | undefined>()
  const [order, setOrder] = useState<OrderStatus | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const isCode = /[a-z]/i.test(query)
    if (!isCode && !isValidCpf(query)) return setError('Informe um CPF válido ou o código de rastreio')
    setError(undefined)
    setOrder(null)
    setLoading(true)
    try {
      const r = await fetch('/api/rastreio', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(isCode ? { code: query } : { cpf: query }) })
      if (!r.ok) throw new Error()
      setOrder(await r.json() as OrderStatus)
    } catch {
      setError('Nenhum pedido aprovado foi encontrado. Confira o CPF ou o código, ou fale com a gente.')
    } finally {
      setLoading(false)
    }
  }

  const step = order ? Math.max(0, SHIPPING_STATUSES.indexOf(order.shippingStatus as (typeof SHIPPING_STATUSES)[number])) : 0
  const url = order?.trackingCode ? carrierTrackingUrl(order.trackingCode) : null
  const events = order ? buildRecordedTimeline(order.purchaseAt, order.shippingStatus, order.shippingUpdatedAt) : []

  return (
    <div className="min-w-0">
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:p-6">
        <div>
          <label htmlFor="cpf-rastreio" className="text-xs font-bold uppercase tracking-wide text-foreground">Digite o CPF da Compra ou Código de Rastreio</label>
          <input id="cpf-rastreio" autoComplete="off" placeholder="CPF ou código de rastreio" value={query}
            onChange={(e) => { const v = e.target.value; setQuery(/[a-z]/i.test(v) ? v.toUpperCase().slice(0, 40) : maskCpf(v)); setError(undefined) }}
            aria-invalid={error ? true : undefined} className={`mt-2 ${inputClass}`} />
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" size="lg" disabled={loading} className="h-12 bg-cta text-primary-foreground hover:bg-cta-hover">
          {loading ? <Loader2 className="animate-spin" /> : <Search />} {loading ? 'Consultando…' : 'Consultar'}
        </Button>
      </form>

      {order && (
        <section aria-live="polite" className="mt-6 rounded-xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <PackageCheck className="mt-0.5 size-6 shrink-0 text-success" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Pedido #{order.orderRef}</p>
              <h2 className="mt-1 text-xl font-bold">{shippingLabel(order.shippingStatus)}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {order.purchaseAt && <>Compra aprovada em {fmtDate(order.purchaseAt)}. </>}
                {order.shippingUpdatedAt && <>Atualizado em {fmtDate(order.shippingUpdatedAt)}.</>}
              </p>
            </div>
          </div>

          <ol className="mt-5 grid grid-cols-5 gap-1.5" aria-label="Etapas do pedido">
            {SHIPPING_STATUSES.map((s, i) => (
              <li key={s} className="min-w-0">
                <span className={`block h-1.5 rounded-full ${i <= step ? 'bg-success' : 'bg-border'}`} />
                <span className={`mt-1.5 block break-words text-[11px] ${i <= step ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>{shippingLabel(s)}</span>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex items-center gap-4 border-y border-border py-4">
            <img src="/media/icedcar-main.webp" alt="Cooler personalizado IcedCar" width={80} height={80} className="size-20 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0"><p className="text-xs text-muted-foreground">Produto</p><p className="mt-1 font-bold">Cooler personalizado IcedCar</p></div>
          </div>

          <h3 className="mt-6 text-base font-bold">Rota da entrega</h3>
          <ol className="mt-4" aria-label="Histórico do envio">
            {events.map((event, index) => (
              <li key={`${event.label}-${event.at}`} className="relative flex gap-3 pb-5 last:pb-0">
                {index < events.length - 1 && <span aria-hidden="true" className="absolute left-[11px] top-6 bottom-0 w-0.5 bg-border" />}
                <span className={`relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full ${index === 0 ? 'bg-cta text-primary-foreground' : 'bg-success text-primary-foreground'}`}>
                  {index === 0 ? <Clock className="size-3.5" /> : <Check className="size-3.5" />}
                </span>
                <div className="min-w-0 pt-0.5 text-sm">
                  <p className={index === 0 ? 'font-bold' : 'font-medium'}>{event.label}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{event.at !== null ? fmtDate(event.at) : 'Aguardando atualização da equipe'}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-5 border-t border-border pt-4 text-sm">
            {order.trackingCode ? (
              <>
                <p className="text-muted-foreground">Código de rastreio da transportadora</p>
                <p className="mt-1 break-all font-mono text-lg font-bold">{order.trackingCode}</p>
                {url ? (
                  <a href={url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 font-semibold text-cta hover:underline">
                    Acompanhar nos Correios <ExternalLink className="size-4" aria-hidden="true" />
                  </a>
                ) : (
                  <p className="mt-2 text-muted-foreground">Consulte o trajeto no site da transportadora com este código.</p>
                )}
              </>
            ) : (
              <p className="text-muted-foreground">O código de rastreio aparece aqui assim que o pedido for postado. Você também recebe por e-mail e WhatsApp.</p>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
