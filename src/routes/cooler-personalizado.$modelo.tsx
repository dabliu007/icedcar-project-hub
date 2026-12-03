import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ArrowRight, ChevronRight, Package, RotateCcw, ShieldCheck, Snowflake, Gift, Video } from 'lucide-react'
import { CAR_PAGES, getCarPage } from '@/lib/car-pages'
import { storePricingQuery } from '@/lib/pricing.functions'
import { SiteFooter } from '@/components/store/site-footer'
import { CartDrawer } from '@/components/store/cart-drawer'
import { SiteHeader } from '@/components/store/site-header'
import { ModelProductGallery } from '@/components/store/model-product-gallery'
import { ModelProductPurchase } from '@/components/store/model-product-purchase'
import { ShippingCalculator } from '@/components/store/shipping-calculator'
import { Stars } from '@/components/store/stars'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { productContentQuery } from '@/lib/product-content.functions'
import { useSuspenseQuery } from '@tanstack/react-query'
import { productLabel } from '@/lib/product-content'
import { PLATE_MAX_LENGTH } from '@/lib/plate'

const SITE = 'https://icedcar.com.br'
const image = `${SITE}/media/icedcar-product-share.webp`

export const Route = createFileRoute('/cooler-personalizado/$modelo')({
  loader: async ({ params, context }) => {
    const car = getCarPage(params.modelo)
    if (!car) throw notFound()
    const [products, pricing] = await Promise.all([context.queryClient.ensureQueryData(productContentQuery()), context.queryClient.ensureQueryData(storePricingQuery())])
    return { car, pricing, content: products.find(item => item.slug === car.slug) }
  },
  head: ({ loaderData }) => {
    const car = loaderData?.car
    if (!car) return { meta: [{ title: 'Modelo indisponível | IcedCar' }, { name: 'description', content: 'Este modelo de cooler IcedCar não está disponível.' }, { property: 'og:title', content: 'Modelo indisponível | IcedCar' }, { property: 'og:description', content: 'Este modelo de cooler IcedCar não está disponível.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' }] }
    const label = productLabel(car)
    const PRICE = loaderData.pricing.price
    const url = `${SITE}/cooler-personalizado/${car.slug}`
    const title = loaderData?.content?.title ? `${loaderData.content.title} | IcedCar` : `Cooler Personalizado ${label} 45L com Nome na Placa | IcedCar`
    const description = loaderData?.content?.summary || `Compre seu cooler personalizado ${label} por R$ ${PRICE.toFixed(2).replace('.', ',')}. Escolha ano, parte frontal ou traseira, cor e nome na placa. 45 litros, até 60 latas e opção de frete grátis.`
    const productImage = loaderData?.content?.images[0]?.url || image
    return {
      meta: [
        { title }, { name: 'description', content: description },
        { property: 'og:title', content: title }, { property: 'og:description', content: description },
        { property: 'og:type', content: 'product' }, { property: 'og:url', content: url },
        { property: 'og:image', content: productImage }, { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: productImage },
      ],
      links: [{ rel: 'canonical', href: url }],
      scripts: [{
        type: 'application/ld+json',
        children: JSON.stringify({ '@context': 'https://schema.org', '@graph': [
          { '@type': 'Product', name: loaderData?.content?.title || `Cooler IcedCar personalizado ${label} 45L`, description, image: [productImage], sku: `icedcar-${car.slug}`, brand: { '@type': 'Brand', name: 'IcedCar' }, offers: { '@type': 'Offer', url, priceCurrency: 'BRL', price: PRICE.toFixed(2), availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', seller: { '@type': 'Organization', name: 'IcedCar' } } },
          { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'IcedCar', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: `Cooler personalizado ${label}`, item: url }] },
        ] }),
      }],
    }
  },
  component: CarPageView,
})

function CarPageView() {
  const { car } = Route.useLoaderData()
  const { data: products } = useSuspenseQuery(productContentQuery())
  const content = products.find(item => item.slug === car.slug)
  const photos = content?.images.flatMap(photo => photo.url ? [{ src: photo.url, alt: photo.alt }] : [])
  const label = productLabel(car)
  const others = CAR_PAGES.filter((item) => item.slug !== car.slug).slice(0, 4)
  return (
    <div className="bg-background text-foreground">
      <SiteHeader compact />
      <main>
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <nav aria-label="Navegação estrutural" className="flex min-w-0 flex-wrap items-center gap-1.5 py-4 text-[11px] text-muted-foreground">
            <Link to="/">Início</Link><ChevronRight className="size-3 shrink-0" /><Link to="/categorias">Coolers</Link><ChevronRight className="size-3 shrink-0" /><Link to="/categorias" search={{ marca: car.brand }}>{car.brand}</Link><ChevronRight className="size-3 shrink-0" /><span>{car.name}</span>
          </nav>
          <section className="grid min-w-0 grid-cols-1 gap-x-12 gap-y-4 pb-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <div className="min-w-0 lg:col-start-2 lg:row-start-1">
              <p className="text-[10px] font-semibold uppercase text-brand">Original IcedCar · Coleção {car.brand}</p>
              <h1 className="mt-2 text-[25px] font-bold leading-tight lg:text-3xl">{content?.title || `Cooler personalizado ${label} 45L`}</h1>
              <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{content?.summary || 'Seu carro. Seu nome na placa. Seu próximo rolê.'}</p>
              <div className="mt-3 flex items-center gap-2 text-xs"><Stars className="size-3.5" /><span className="font-semibold">4,9</span><Link to="/" hash="avaliacoes" className="text-muted-foreground underline underline-offset-2">Avaliações da IcedCar</Link></div>
            </div>
            <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
              <ModelProductGallery key={car.slug} images={photos} />
              <div className="mt-5 grid grid-cols-3 divide-x divide-border border-y border-border py-4">
                {[{ icon: Snowflake, title: 'Até 12 horas', text: 'de conservação' }, { icon: Package, title: '45 litros', text: 'até 60 latas' }, { icon: Gift, title: 'Placa de brinde', text: 'com seu nome' }].map(({ icon: Icon, title, text }) => <div key={title} className="flex min-w-0 flex-col items-center gap-1 text-center"><Icon className="mb-1 size-5 text-brand" /><strong className="text-[11px]">{title}</strong><span className="text-[10px] text-muted-foreground">{text}</span></div>)}
              </div>
            </div>
            <div className="min-w-0 lg:col-start-2 lg:row-start-2">
              <ModelProductPurchase key={car.slug} car={car} />
              <div className="mt-5"><ShippingCalculator compact extraDays={0} /></div>
              <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted-foreground"><RotateCcw className="mt-0.5 size-4 shrink-0" /><span><Link to="/politicas/$slug" params={{ slug: 'reembolso' }} className="underline underline-offset-2">Trocas e devoluções</Link> em até 7 dias após o recebimento.</span></div>
            </div>
          </section>
        </div>
        <nav aria-label="Informações do produto" className="border-y border-border bg-store-soft">
          <div className="mx-auto flex max-w-7xl gap-7 overflow-x-auto px-5 lg:px-8">
            {[['detalhes', 'Sobre o produto'], ['caracteristicas', 'Ficha técnica'], ['personalizacao', 'Personalização'], ['duvidas-produto', 'Dúvidas frequentes']].map(([id, title]) => <a key={id} href={`#${id}`} className="shrink-0 py-4 text-xs font-semibold hover:text-brand">{title}</a>)}
          </div>
        </nav>
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <section id="detalhes" className="scroll-mt-44 border-b border-border py-9">
            <p className="text-xs font-semibold uppercase text-brand">Muito mais que um cooler</p>
            <h2 className="mt-2 text-2xl font-bold">Sua paixão por {car.name} vai junto.</h2>
            <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-7 text-muted-foreground">{content?.description || `${car.intro} Com 45 litros, espaço para até 60 latas e conservação térmica por até 12 horas, seu IcedCar é feito para acompanhar os encontros, viagens e churrascos.`}</p>
          </section>
          <section id="caracteristicas" className="scroll-mt-44 border-b border-border py-9">
            <h2 className="text-2xl font-bold">Cada detalhe do seu IcedCar</h2>
            <dl className="mt-5 grid overflow-hidden rounded-md border border-border text-sm md:grid-cols-2">
              {[['Marca', 'IcedCar'], ['Modelo da arte', label], ['Capacidade', '45 litros · até 60 latas'], ['Conservação térmica', 'Até 12 horas'], ['Dimensões', '65 × 40 × 38 cm'], ['Personalização', 'Ano, versão, cor e placa'], ['Vista do veículo', 'Frontal ou traseira'], ['Nome na placa', `Até ${PLATE_MAX_LENGTH} caracteres`]].map(([name, value], index) => <div key={name} className={`grid grid-cols-2 gap-3 p-4 ${index % 2 === 0 ? 'bg-store-soft' : 'bg-background'}`}><dt className="text-muted-foreground">{name}</dt><dd className="font-medium">{value}</dd></div>)}
            </dl>
          </section>
          <section id="personalizacao" className="scroll-mt-44 border-b border-border py-9">
            <h2 className="text-2xl font-bold">Feito com você, do começo ao fim.</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {[{ icon: Gift, title: '1. Escolha os detalhes', text: 'Informe ano, vista e cor do veículo. Seu nome na placa é escolhido no checkout.' }, { icon: Video, title: '2. Acompanhe a montagem', text: 'Após a compra confirmada, você acompanha a personalização com nossa equipe pelo WhatsApp, por vídeos ou vídeo chamada.' }, { icon: ShieldCheck, title: '3. Aprove e receba', text: 'Seu cooler só é despachado depois da sua confirmação de que a personalização ficou como você gostaria.' }].map(({ icon: Icon, title, text }) => <div key={title}><Icon className="size-6 text-brand" /><h3 className="mt-3 text-base font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p></div>)}
            </div>
          </section>
          <section id="duvidas-produto" className="scroll-mt-44 border-b border-border py-9">
            <h2 className="mb-5 text-2xl font-bold">Antes de levar o seu</h2>
            {[['Posso escolher a frente ou a traseira?', 'Sim. Escolha a vista do veículo e a cor na personalização acima.'], ['Quando escolho o nome da placa?', 'O nome é informado na etapa de pagamento. A placa é brinde.'], ['Como calculo o prazo de entrega?', 'Informe seu CEP no campo de frete desta página para conferir as opções e os prazos disponíveis.'], ['Não encontrei meu modelo. Vocês fazem?', 'Sim. Você pode solicitar outro veículo na opção de personalização sob medida. Modelos fora da lista têm prazo adicional de produção.']].map(([question, answer]) => <details key={question} className="border-b border-border py-4"><summary className="cursor-pointer text-sm font-semibold">{question}</summary><p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{answer}</p></details>)}
          </section>
          <section className="py-9">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"><h2 className="text-xl font-bold">Explore a garagem</h2><Link to="/categorias" className="flex items-center gap-1 text-xs text-brand">Ver todos<ArrowRight className="size-3" /></Link></div>
            <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">{others.map((item) => <Link key={item.slug} to="/cooler-personalizado/$modelo" params={{ modelo: item.slug }} className="min-w-0 rounded-md border border-border p-4 hover:border-brand"><p className="text-[10px] text-muted-foreground">{item.brand} · 45L</p><strong className="mt-2 block text-sm">Cooler: {item.brand} {item.name}</strong><span className="mt-3 flex items-center gap-2 text-xs font-semibold text-brand">Personalizar<ArrowRight className="size-3" /></span></Link>)}</div>
            <Link to="/personalizar" search={{ sobMedida: true }} className={cn(buttonVariants({ variant: 'outline' }), 'mt-6 h-11 gap-2')}>Solicitar outro modelo<ArrowRight className="size-4" /></Link>
          </section>
        </div>
      </main>
      <SiteFooter /><CartDrawer />
    </div>
  )
}
