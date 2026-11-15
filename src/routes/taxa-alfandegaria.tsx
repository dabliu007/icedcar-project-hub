import { useEffect, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { AlertTriangle, Check, Clock, ArrowLeft, CalendarDays, MapPin, PackageCheck, ShieldCheck, User } from 'lucide-react'
import { SiteFooter } from '@/components/store/site-footer'
import { CustomsFeePayment } from '@/components/store/customs-fee-payment'
import { getTrackingSession } from '@/lib/tracking-session'
import { CUSTOMS_FEE } from '@/lib/order-lookup'
import { formatBRL } from '@/components/store/cart-context'
import { buildStageTimeline, buildTimeline } from '@/lib/delivery-timeline'

const title = 'Taxa alfandegária do seu pedido | IcedCar'
const description = 'Veja a situação do envio do seu pedido IcedCar e gere o Pix da taxa alfandegária para liberar a entrega.'

type Timeline = ReturnType<typeof buildTimeline>
const fmt = (ms: number) => new Date(ms).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

export const Route = createFileRoute('/taxa-alfandegaria')({
  head: () => ({
    meta: [{ title }, { name: 'description', content: description }, { name: 'robots', content: 'noindex' }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }],
  }),
  component: CustomsFeePage,
})

function CustomsFeePage() {
  const [session, setSession] = useState<ReturnType<typeof getTrackingSession>>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const current = getTrackingSession()
    setSession(current)
    setReady(true)
    if (!current) return
    let active = true
    const refresh = () => {
    if (document.visibilityState !== 'visible') return
    fetch('/api/rastreio', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(current.trackingCode ? { code: current.trackingCode, details: true } : { cpf: current.cpf, name: current.name }) })
      .then((r) => r.json()).catch(() => ({}))
      .then((d: { purchaseAt?: number | null; feePaidAt?: number | null; stage?: number | null; stageAt?: number | null; trackingCode?: string }) => {
        if (!active) return
        setTrackingCode(d.trackingCode ?? current.trackingCode ?? '')
        // A stage pinned in the admin panel wins over the automatic script.
        if (typeof d.stage === 'number') { const t = buildStageTimeline(d.stage, d.stageAt ?? Date.now()); return setTimeline({ ...t, awaitingFee: t.awaitingFee && !d.feePaidAt }) }
        if (!d.purchaseAt) { setTimeline(null); setLookupError('Nenhum pedido aprovado foi localizado. Confira o código ou o CPF da compra.'); return }
        setLookupError('')
        setTimeline(buildTimeline(d.purchaseAt, d.feePaidAt ?? null, Date.now()))
      })
    }
    refresh()
    const interval = setInterval(refresh, 30_000)
    document.addEventListener('visibilitychange', refresh)
    return () => { active = false; clearInterval(interval); document.removeEventListener('visibilitychange', refresh) }
  }, [])
  const [timeline, setTimeline] = useState<Timeline | null>(null)
  const [trackingCode, setTrackingCode] = useState('')
  const [lookupError, setLookupError] = useState('')
  const latest = timeline?.events[timeline.events.length - 1]

  return (
    <div className="bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto grid h-20 max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 sm:px-8">
          <Link to="/" aria-label="IcedCar — início" className="w-fit"><img src="/brand/icedcar-logo.svg" alt="IcedCar" width={124} height={41} /></Link>
          <Link to="/rastreio" className="flex shrink-0 items-center gap-2 text-sm font-medium hover:text-cta"><ArrowLeft className="size-4" /> Voltar ao rastreio</Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-12">
        {!ready ? null : !session ? (
          <div className="rounded-xl border border-border bg-card p-6 text-center">
            <h1 className="text-xl font-bold">Consulte seu pedido primeiro</h1>
            <p className="mt-3 text-sm text-muted-foreground">Informe o CPF da compra na página de rastreio para ver a situação do envio.</p>
            <Link to="/rastreio" className="mt-5 inline-flex h-11 items-center rounded-md bg-cta px-5 text-sm font-semibold text-white hover:bg-cta-hover">Ir para o rastreio</Link>
          </div>
        ) : (
          <div className="grid gap-5">
            <section>
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-sm font-bold text-amber-800"><AlertTriangle className="size-4 shrink-0" /> {latest?.label ?? (lookupError ? 'Pedido não localizado' : 'Consultando pedido…')}</span>
              <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">{timeline?.awaitingFee ? 'Taxa alfandegária pendente' : 'Rastreio do seu pedido'}</h1>
              {lookupError && <p role="alert" className="mt-3 text-sm text-destructive">{lookupError}</p>}
              {timeline?.awaitingFee && <p className="mt-3 text-base leading-relaxed text-muted-foreground">Para liberar a entrega do seu pedido, é necessário o pagamento da taxa alfandegária de <strong className="text-foreground">{formatBRL(CUSTOMS_FEE)}</strong>.</p>}
            </section>
            <dl className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2 sm:p-6">
              <div className="flex items-start gap-3"><User className="mt-0.5 size-5 shrink-0 text-cta" /><div className="min-w-0"><dt className="text-xs font-medium text-muted-foreground">Nome</dt><dd className="mt-1 text-base font-semibold break-words">{session.name}</dd></div></div>
              <div className="flex items-start gap-3"><CalendarDays className="mt-0.5 size-5 shrink-0 text-cta" /><div className="min-w-0"><dt className="text-xs font-medium text-muted-foreground">CPF</dt><dd className="mt-1 text-base font-semibold">{session.cpf}</dd></div></div>
              {trackingCode && <div className="sm:col-span-2"><dt className="text-xs font-medium text-muted-foreground">Código de rastreio</dt><dd className="mt-1 break-all font-mono text-lg font-bold">{trackingCode}</dd></div>}
              <div className="flex items-start gap-3 sm:col-span-2"><MapPin className="mt-0.5 size-5 shrink-0 text-cta" /><div className="min-w-0"><dt className="text-xs font-medium text-muted-foreground">Etapa atual da encomenda</dt><dd className="mt-1 text-base font-semibold">{latest?.label ?? 'Consultando pedido…'}</dd></div></div>
            </dl>
            <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
              <img src="/media/icedcar-main.webp" alt="Ice Cooler Personalizado 45L" width={80} height={80} className="size-20 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0"><p className="text-xs font-medium text-muted-foreground">Produto</p><p className="mt-1 text-base font-bold">Ice Cooler Personalizado 45L</p><p className="mt-1 text-xs text-muted-foreground">Quantidade: 1</p></div>
            </div>
            <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <h2 className="text-base font-bold">Rota da entrega</h2>
              <ol className="mt-4">
                {[...(timeline?.events ?? [])].reverse().map((e, i) => (
                  <li key={e.at + e.label} className="relative flex gap-3 pb-5 last:pb-0">
                    {i < (timeline?.events.length ?? 0) - 1 && <span aria-hidden="true" className="absolute left-[11px] top-6 h-[calc(100%-1.25rem)] w-0.5 bg-border" />}
                    <span className={`relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full ${i === 0 ? 'bg-amber-500 text-white' : 'bg-success text-white'}`}>
                      {i === 0 ? <Clock className="size-3.5" /> : <Check className="size-3.5" />}
                    </span>
                    <span className="min-w-0 pt-0.5 text-sm">
                      <span className={i === 0 ? 'font-bold' : 'font-medium'}>{e.label}</span>
                      {e.detail && <span className="block text-muted-foreground">{e.detail}</span>}
                      <span className="block text-xs text-muted-foreground">{fmt(e.at)}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>
            {timeline?.awaitingFee && <div className="rounded-xl border border-car-red/30 bg-car-red/5 p-5 sm:p-6">
              <p className="flex items-center gap-2 text-sm font-bold text-car-red"><PackageCheck className="size-5 shrink-0" /> Por que meu pedido está parado?</p>
              <p className="mt-3 text-sm leading-relaxed text-neutral-700">Seu produto é importado e fica armazenado no galpão do Porto de Navegantes (SC). Durante o envio, a encomenda ficou retida na alfândega de Curitiba (PR), por onde o produto é despachado. Por esse motivo, é necessário o pagamento da taxa alfandegária para a liberação e a continuidade da entrega.</p>
            </div>}
            {timeline?.awaitingFee && <CustomsFeePayment cpf={session.cpf} name={session.name} />}
            <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0" /> Pagamento seguro via Pix</p>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
