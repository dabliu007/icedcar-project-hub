import { createFileRoute } from '@tanstack/react-router'
import { Check, LockKeyhole, Mail, MessageCircle, Truck } from 'lucide-react'
import Image from '@/lib/shims/image'
import Link from '@/lib/shims/link'
import { SiteFooter } from '@/components/store/site-footer'
import { ReceiptUpload } from '@/components/store/receipt-upload'

type ObrigadoSearch = {
  pedido: string | undefined
  nome: string | undefined
  email: string | undefined
  valor: string | undefined
  entrega: string | undefined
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
  const { pedido, nome, email, valor, entrega } = Route.useSearch()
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
          <h1 className="mt-4 text-2xl font-bold">Pagamento confirmado!</h1>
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
          {total && <p className="mt-3 text-sm font-semibold">Total pago: {total}</p>}
        </section>

        <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <Truck className="mt-0.5 size-6 shrink-0 text-foreground" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold">Prazo de entrega</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Seu IcedCar entra em produção assim que o pagamento é confirmado.{' '}
                {entrega ?? 'O prazo de entrega foi informado na finalização da compra.'}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <MessageCircle className="mt-0.5 size-6 shrink-0 text-foreground" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold">Código de rastreio</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Em até <span className="font-semibold text-foreground">48h</span> você receberá o código de rastreio por{' '}
                <span className="font-semibold text-foreground">WhatsApp</span> ou <span className="font-semibold text-foreground">E-mail</span>.
              </p>
              {email && <p className="mt-1 text-xs text-muted-foreground">Fique de olho em {email} e nas mensagens do WhatsApp.</p>}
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
