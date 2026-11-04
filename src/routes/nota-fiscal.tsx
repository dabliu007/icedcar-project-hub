import { useEffect, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { AlertTriangle, FileText, LockKeyhole, PackageCheck, ShieldCheck } from 'lucide-react'
import { SiteFooter } from '@/components/store/site-footer'
import { CustomsFeePayment } from '@/components/store/customs-fee-payment'
import { getUpsellSession } from '@/lib/tracking-session'
import { NF_FEE } from '@/lib/order-lookup'
import { formatBRL } from '@/components/store/cart-context'

type Search = { pedido: string | undefined; nome: string | undefined; email: string | undefined; valor: string | undefined; entrega: string | undefined }
const str = (v: unknown) => (typeof v === 'string' ? v : undefined)
const title = 'Nota fiscal de importação | IcedCar'
const description = 'Pague a taxa de emissão da nota fiscal de importação para liberar o envio imediato do seu IcedCar.'

export const Route = createFileRoute('/nota-fiscal')({
  validateSearch: (s: Record<string, unknown>): Search => ({ pedido: str(s.pedido), nome: str(s.nome), email: str(s.email), valor: str(s.valor), entrega: str(s.entrega) }),
  head: () => ({
    meta: [{ title }, { name: 'description', content: description }, { name: 'robots', content: 'noindex, nofollow' }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }],
  }),
  component: NotaFiscalPage,
})

function NotaFiscalPage() {
  const search = Route.useSearch()
  const [session, setSession] = useState<ReturnType<typeof getUpsellSession>>(null)
  const [ready, setReady] = useState(false)
  const [paid, setPaid] = useState(false)
  useEffect(() => { setSession(getUpsellSession()); setReady(true) }, [])

  return (
    <div className="checkout-theme min-h-dvh bg-checkout-page text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-checkout-header">
        <div className="mx-auto flex h-16 max-w-xl items-center justify-between gap-3 px-4">
          <span className="size-5" aria-hidden="true" />
          <Link to="/" aria-label="IcedCar"><img src="/brand/icedcar-logo.svg" alt="IcedCar" width={120} height={40} /></Link>
          <LockKeyhole className="size-5 shrink-0" aria-label="Ambiente 100% seguro" />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-xl flex-col gap-5 px-5 py-8">
        <section>
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-sm font-bold text-amber-800"><AlertTriangle className="size-4 shrink-0" /> Ação necessária</span>
          <h1 className="mt-4 text-2xl font-bold leading-tight sm:text-3xl">Ops… seu produto é importado</h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">Por esse motivo é necessário pagar a <strong className="text-foreground">taxa de importação presente na nota fiscal</strong>.</p>
        </section>
        <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-5">
          <PackageCheck className="mt-0.5 size-6 shrink-0 text-success" aria-hidden="true" />
          <p className="text-sm leading-relaxed">Seu produto já foi importado e temos <strong>envio imediato</strong> em nosso estoque, mas para que seja liberado é necessário o pagamento da <strong>taxa de emissão da NF de importação</strong>.</p>
        </div>
        <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
          <FileText className="size-8 shrink-0 text-cta" aria-hidden="true" />
          <div className="min-w-0 flex-1"><p className="text-xs font-medium text-muted-foreground">Nota fiscal de importação{search.pedido ? ` · Pedido #${search.pedido}` : ''}</p><p className="mt-1 text-base font-bold">Valor: {formatBRL(NF_FEE)}</p></div>
        </div>
        {ready && session && <CustomsFeePayment kind="nf" cpf={session.cpf} name={session.name} onPaid={() => setPaid(true)} />}
        <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0" /> Pagamento seguro via Pix</p>
        <Link to="/obrigado" search={search} className={paid ? 'flex h-13 items-center justify-center rounded-lg bg-ink text-[15px] font-semibold text-white' : 'text-center text-xs text-muted-foreground underline'}>
          {paid ? 'Continuar' : 'Ver detalhes do meu pedido'}
        </Link>
      </main>
      <SiteFooter />
    </div>
  )
}
