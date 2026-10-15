import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ArrowLeft, ChevronRight, LockKeyhole, Package, RotateCcw, ShieldCheck, ShoppingBag } from 'lucide-react'
import { CAR_PAGES, getCarPage } from '@/lib/car-pages'
import { PRICE } from '@/lib/pricing'
import { SiteFooter } from '@/components/store/site-footer'
import { CartDrawer } from '@/components/store/cart-drawer'
import { useCart } from '@/components/store/cart-context'
import { ModelProductGallery } from '@/components/store/model-product-gallery'
import { ModelProductPurchase } from '@/components/store/model-product-purchase'
import { ShippingCalculator } from '@/components/store/shipping-calculator'
import { Stars } from '@/components/store/stars'
import { Button } from '@/components/ui/button'

const SITE = 'https://www.icecar.com.br'
const image = `${SITE}/media/icedcar-product-share.webp`

export const Route = createFileRoute('/cooler-personalizado/$modelo')({
  loader: ({ params }) => {
    const car = getCarPage(params.modelo)
    if (!car) throw notFound()
    return { car }
  },
  head: ({ loaderData }) => {
    const car = loaderData?.car
    if (!car) return { meta: [{ title: 'Modelo indisponível | IcedCar' }, { name: 'description', content: 'Este modelo de cooler IcedCar não está disponível.' }, { property: 'og:title', content: 'Modelo indisponível | IcedCar' }, { property: 'og:description', content: 'Este modelo de cooler IcedCar não está disponível.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' }] }
    const label = car.brand === car.name ? car.name : `${car.brand} ${car.name}`
    const url = `${SITE}/cooler-personalizado/${car.slug}`
    const title = `Cooler Personalizado ${label} 45L com Nome na Placa | IcedCar`
    const description = `Compre seu cooler personalizado ${label} por R$ ${PRICE.toFixed(2).replace('.', ',')}. Escolha ano, parte frontal ou traseira, cor e nome na placa. 45 litros, até 60 latas e opção de frete grátis.`
    return {
      meta: [
        { title }, { name: 'description', content: description },
        { property: 'og:title', content: title }, { property: 'og:description', content: description },
        { property: 'og:type', content: 'product' }, { property: 'og:url', content: url },
        { property: 'og:image', content: image }, { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: image },
      ],
      links: [{ rel: 'canonical', href: url }],
      scripts: [{
        type: 'application/ld+json',
        children: JSON.stringify({ '@context': 'https://schema.org', '@graph': [
          { '@type': 'Product', name: `Cooler IcedCar personalizado ${label} 45L`, description, image: [image], sku: `icedcar-${car.slug}`, brand: { '@type': 'Brand', name: 'IcedCar' }, offers: { '@type': 'Offer', url, priceCurrency: 'BRL', price: PRICE.toFixed(2), availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', seller: { '@type': 'Organization', name: 'IcedCar' } } },
          { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'IcedCar', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: `Cooler personalizado ${label}`, item: url }] },
        ] }),
      }],
    }
  },
  component: CarPageView,
})

function CarPageView() {
  const { car } = Route.useLoaderData()
  const { count, setOpen } = useCart()
  const label = car.brand === car.name ? car.name : `${car.brand} ${car.name}`
  const others = CAR_PAGES.filter((item) => item.slug !== car.slug)
  return (
    <div className="bg-background pb-20 text-foreground lg:pb-0">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
          <Link to="/" aria-label="IcedCar - Início"><img src="/brand/icedcar-logo.svg" alt="IcedCar" width={124} height={41} /></Link>
          <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex"><LockKeyhole className="size-4" /> Loja oficial IcedCar</span>
          <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label={`Abrir carrinho (${count} itens)`} className="relative"><ShoppingBag className="size-5" />{count > 0 && <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-cta text-[10px] text-primary-foreground">{count}</span>}</Button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 lg:px-8">
        <nav aria-label="Navegação estrutural" className="flex flex-wrap items-center gap-1.5 py-4 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-cta">Início</Link><ChevronRight className="size-3" /><span>Coolers personalizados</span><ChevronRight className="size-3" /><span className="font-medium text-foreground">{label}</span>
        </nav>
        <section className="grid min-w-0 grid-cols-1 gap-x-12 gap-y-5 pb-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="min-w-0 lg:col-start-2 lg:row-start-1">
            <p className="text-xs text-muted-foreground">IcedCar · Personalizado para você</p>
            <h1 className="mt-2 text-2xl font-bold leading-snug lg:text-3xl">Cooler personalizado {label} 45L com seu nome na placa</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs"><span className="font-medium">4,9</span><Stars className="size-3.5" /><span className="text-muted-foreground">Avaliações da loja IcedCar</span></div>
          </div>
          <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1"><ModelProductGallery /></div>
          <div className="min-w-0 lg:col-start-2 lg:row-start-2">
            <ModelProductPurchase key={car.slug} car={car} />
            <div className="mt-6 border-t border-border pt-5"><ShippingCalculator compact extraDays={0} /></div>
            <ul className="mt-5 space-y-3 text-xs text-muted-foreground">
              <li className="flex gap-2"><ShieldCheck className="size-4 shrink-0 text-success" /><span><strong className="text-foreground">Produto original.</strong> Produzido pela IcedCar.</span></li>
              <li className="flex gap-2"><RotateCcw className="size-4 shrink-0" /><span><Link to="/politicas/$slug" params={{ slug: 'reembolso' }} className="underline underline-offset-2">Trocas e devoluções</Link> em até 7 dias após o recebimento.</span></li>
              <li className="flex gap-2"><Package className="size-4 shrink-0" /><span>Código de rastreio em até 48h por WhatsApp ou e-mail após a confirmação do pagamento.</span></li>
            </ul>
          </div>
        </section>
        <section className="border-t border-border py-8" aria-labelledby="specifications-title">
          <h2 id="specifications-title" className="text-xl font-bold">Características do produto</h2>
          <dl className="mt-5 grid overflow-hidden rounded-md border border-border text-sm md:grid-cols-2">
            {[
              ['Marca', 'IcedCar'], ['Modelo da arte', label], ['Capacidade', '45 litros · até 60 latas'], ['Conservação térmica', 'Até 12 horas'], ['Dimensões', '65 × 40 × 38 cm'], ['Personalização', 'Ano, versão, cor e nome na placa'], ['Vista do veículo', 'Frontal ou traseira'], ['Nome na placa', 'Até 7 caracteres'],
            ].map(([name, value], index) => <div key={name} className={`grid grid-cols-2 gap-3 p-3 ${Math.floor(index / 2) % 2 === 0 ? 'bg-muted' : 'bg-background'}`}><dt className="text-muted-foreground">{name}</dt><dd className="font-medium">{value}</dd></div>)}
          </dl>
        </section>
        <section className="border-t border-border py-8">
          <h2 className="text-xl font-bold">Descrição</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">{car.intro} O cooler IcedCar tem capacidade de 45 litros para até 60 latas e conservação térmica de até 12 horas. A arte é personalizada com a {car.name}, na vista frontal ou traseira, na cor escolhida e com seu nome ou apelido na placa.</p>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">Informe o ano e, se desejar, a versão do seu veículo. As fotos mostram exemplos da linha IcedCar; o acabamento da arte acompanha as informações da sua compra.</p>
        </section>
        <nav aria-label="Outros modelos" className="border-t border-border py-8">
          <h2 className="text-xl font-bold">Encontre outro modelo</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">{others.map((item) => <li key={item.slug}><Link to="/cooler-personalizado/$modelo" params={{ modelo: item.slug }} className="flex items-center justify-between gap-2 border-b border-border py-2 text-sm hover:text-cta">{item.brand === item.name ? item.name : `${item.brand} ${item.name}`}<ChevronRight className="size-4 shrink-0" /></Link></li>)}</ul>
          <Link to="/" className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-cta"><ArrowLeft className="size-4" /> Voltar à loja</Link>
        </nav>
      </main>
      <SiteFooter />
      <CartDrawer />
    </div>
  )
}
