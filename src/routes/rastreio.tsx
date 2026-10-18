import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, ChevronRight, Clock3, Mail, PackageCheck, ShieldAlert, ShieldCheck, Truck } from 'lucide-react'
import { TrackingWidget } from '@/components/store/tracking-widget'
import { SiteFooter } from '@/components/store/site-footer'
import { STORE_INFO } from '@/lib/policies'

const title = 'Rastreie seu pedido | IcedCar'
const description = 'Acompanhe a entrega do seu IcedCar com seu código de rastreio. Consulte o status e as atualizações da sua encomenda.'

export const Route = createFileRoute('/rastreio')({
  head: () => ({
    meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }],
    links: [{ rel: 'canonical', href: 'https://www.icecar.com.br/rastreio' }],
  }),
  component: TrackingPage,
})

function TrackingPage() {
  return (
    <div className="bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto grid h-20 max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 sm:px-8">
          <Link to="/" aria-label="IcedCar — início" className="w-fit"><img src="/brand/icedcar-logo.svg" alt="IcedCar" width={124} height={41} /></Link>
          <Link to="/" className="flex shrink-0 items-center gap-2 text-sm font-medium hover:text-cta"><ArrowLeft className="size-4" /> Voltar à loja</Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 sm:pb-20">
        <nav aria-label="Navegação estrutural" className="flex items-center gap-2 py-6 text-xs text-muted-foreground"><Link to="/" className="hover:text-cta">Início</Link><ChevronRight className="size-3" /><span aria-current="page">Rastrear pedido</span></nav>
        <section aria-label="Aviso importante sobre golpes" className="mb-8 grid gap-3 rounded-xl border border-car-red/30 bg-car-red/5 p-4 sm:p-5">
          <p className="flex items-center gap-2 text-sm font-bold text-car-red sm:text-base"><ShieldAlert className="size-5 shrink-0" aria-hidden="true" /> Atenção: pedidos realizados antes do dia 12/10/2026 são oriundos de golpes</p>
          <p className="text-sm leading-relaxed text-neutral-700">Nosso estoque retornou no dia 12/10/2026 e somente então foram abertas as vendas através dos canais oficiais.</p>
          <p className="text-sm leading-relaxed text-neutral-700">Se você não comprou através do <a href="https://www.icecar.com.br" className="font-semibold text-car-red hover:underline">www.icecar.com.br</a> infelizmente caiu em uma fraude e não nos responsabilizamos por compras feitas em canais não oficiais.</p>
          <p className="text-sm leading-relaxed text-neutral-700">As medidas cabíveis já foram tomadas e estão sendo acompanhadas pela Polícia Civil.</p>
        </section>
        <section className="border-b border-border pb-8 sm:pb-10">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase text-cta"><Truck className="size-4" /> Sua entrega IcedCar</p>
          <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">Onde está seu IcedCar?</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">Cada etapa da sua entrega, em um só lugar.</p>
        </section>
        <div className="grid min-w-0 grid-cols-1 gap-10 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,280px)] lg:gap-12 lg:pt-10">
          <section aria-label="Consultar rastreio" className="min-w-0"><TrackingWidget /><p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0" /> Consulta segura do seu pedido</p></section>
          <aside className="min-w-0 border-t border-border pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3"><Clock3 className="mt-0.5 size-5 text-cta" /><div className="min-w-0"><h2 className="text-base font-bold">Ainda não recebeu o código?</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Em até 48h após a confirmação do pagamento, você receberá o código de rastreio por WhatsApp ou e-mail.</p></div></div>
            <div className="mt-7 grid grid-cols-[auto_minmax(0,1fr)] gap-3 border-t border-border pt-7"><PackageCheck className="mt-0.5 size-5 text-success" /><div className="min-w-0"><h2 className="text-sm font-bold">Prazo de entrega</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">O prazo segue a modalidade de frete escolhida na sua compra.</p><Link to="/politicas/$slug" params={{ slug: 'entrega' }} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-cta hover:underline">Consultar prazos <ChevronRight className="size-4" /></Link></div></div>
            <div className="mt-7 border-t border-border pt-7"><h2 className="text-sm font-bold">Precisa de ajuda?</h2><a href={`mailto:${STORE_INFO.email}`} className="mt-3 inline-flex max-w-full items-center gap-2 text-sm text-muted-foreground hover:text-cta"><Mail className="size-4 shrink-0" /><span className="min-w-0 break-all">{STORE_INFO.email}</span></a></div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}