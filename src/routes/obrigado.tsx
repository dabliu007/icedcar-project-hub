import { createFileRoute } from '@tanstack/react-router'
import { Check, LockKeyhole, Mail, MessageCircle, Truck } from 'lucide-react'
import Image from '@/lib/shims/image'
import Link from '@/lib/shims/link'
import { SiteFooter } from '@/components/store/site-footer'
import { ReceiptUpload } from '@/components/store/receipt-upload'
import { useServerFn } from '@tanstack/react-start'
import { useEffect, useState } from 'react'
import { getConfirmedOrderTracking } from '@/lib/order-tracking.functions'
import { Button } from '@/components/ui/button'

type ObrigadoSearch = {
  pedido: string | undefined
  nome: string | undefined
  email: string | undefined
  valor: string | undefined
  entrega: string | undefined
  transacao: string | undefined
}

// The router parses search values, so "197.00" arrives as the number 197:
// keep numbers by reading them back as text, otherwise the paid total disappears.
const text = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' && !Number.isNaN(v) ? String(v) : undefined)

export const Route = createFileRoute('/obrigado')({
  validateSearch: (search: Record<string, unknown>): ObrigadoSearch => ({
    pedido: text(search.pedido),
    nome: text(search.nome),
    email: text(search.email),
    valor: text(search.valor),
    entrega: text(search.entrega),
    transacao: text(search.transacao),
  }),
  head: () => ({
    meta: [
      { title: 'Pedido confirmado | IcedCar' },
      {
        name: 'description',
        content: 'Obrigado pela sua compra! Acompanhe o prazo de entrega e o código de rastreio do seu IcedCar.',
      },
      { name: 'robots', content: 'noindex, nofollow' },
      { property: 'og:title', content: 'Pedido confirmado | IcedCar' },
      {
        property: 'og:description',
        content: 'Obrigado pela sua compra! Acompanhe o prazo de entrega e o código de rastreio do seu IcedCar.',
      },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  component: ObrigadoPage,
})

function ObrigadoPage() {
  const { pedido, nome, valor, transacao, entrega } = Route.useSearch()
  const readTracking = useServerFn(getConfirmedOrderTracking)
  const [tracking, setTracking] = useState<{ code: string } | null>(null)
  const [trackingState, setTrackingState] = useState('Verificando a confirmação do pagamento…')
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    let active = true
    if (!pedido || !transacao) { setTrackingState('Abra esta página pelo pagamento do seu pedido para consultar o código.'); return }
    readTracking({ data: { transactionId: transacao, orderRef: pedido } }).then(result => {
      if (!active) return
      setTracking(result)
      setTrackingState(result ? '' : 'Aguardando a confirmação do pagamento. O rastreio ficará disponível após a aprovação.')
    }).catch(() => { if (active) setTrackingState('Não foi possível consultar seu rastreio. Atualize a página para tentar novamente.') })
    return () => { active = false }
  }, [pedido, transacao, readTracking])
  const firstName = (nome ?? '').trim().split(/\s+/)[0]
  const amount = valor && !Number.isNaN(Number(valor)) ? Number(valor) : null
  const total = amount !== null ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount) : null

  return (
    <div className="checkout-theme min-h-dvh bg-checkout-page text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-checkout-header">
        <div className="mx-auto flex h-16 max-w-xl items-center justify-between gap-3 px-4">
          <span className="size-5" aria-hidden="true" />
          <Link href="/" aria-label="IcedCar - voltar para a loja" className="shrink-0">
            <Image src="/brand/icedcar-logo.svg" alt="IcedCar" width={120} height={40} priority />
          </Link>
          <LockKeyhole className="size-5 shrink-0" aria-label="Ambiente 100% seguro" />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-col gap-5 px-5 py-10">
        <section className="rounded-xl border border-border bg-card p-6 text-center shadow-sm">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-checkout-dark">
            <Check className="size-9 text-checkout-dark-foreground" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-bold">{tracking ? 'Pagamento confirmado!' : 'Seu pedido IcedCar'}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {firstName ? `Obrigado, ${firstName}! ` : 'Obrigado! '}
            {pedido ? (
              <>
                Seu pedido <span className="font-semibold text-foreground">#{pedido}</span> foi registrado com sucesso.
              </>
            ) : (
              'Seu pedido foi registrado com sucesso.'
            )}
          </p>
          {total && tracking && <p className="mt-3 text-sm font-semibold">Total pago: {total}</p>}
        </section>

        <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <Truck className="mt-0.5 size-6 shrink-0 text-foreground" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold">Produção e envio</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {tracking ? 'Seu IcedCar entra em produção. Nossa equipe fala com você pelo WhatsApp para confirmar os detalhes antes do envio.' : trackingState}
              </p>
              {tracking && entrega && /^Receba (até|em) .{1,90}\d{2}\/\d{2}\/\d{4}$/.test(entrega) && <p className="mt-3 text-sm font-semibold text-foreground">Previsão de entrega: {entrega.replace(/^Receba (até|em) /, '')}</p>}
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <MessageCircle className="mt-0.5 size-6 shrink-0 text-foreground" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold">Código de rastreio</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {tracking?.code ? 'Seu pedido já foi postado.' : 'Você recebe o código de rastreio da transportadora por e-mail e WhatsApp assim que o pedido for postado.'}
              </p>
              {tracking?.code && <>
                <p className="mt-3 break-all font-mono text-xl font-bold" aria-label="Código de rastreio">{tracking.code}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(tracking.code); setCopied(true) } catch { setCopied(false) } }}>{copied ? 'Copiado!' : 'Copiar código'}</Button>
                  <Link href="/rastreio" className="inline-flex items-center rounded-lg border border-border px-3 py-2 text-sm font-semibold">Acompanhar pedido</Link>
                </div>
              </>}
            </div>
          </div>
        </section>

        <ReceiptUpload orderRef={pedido} name={nome} />

        <Link
          href="/"
          className="flex h-13 items-center justify-center rounded-lg bg-ink text-[15px] font-semibold text-white"
        >
          Voltar para a loja
        </Link>
      </main>

      <SiteFooter />
    </div>
  )
}
