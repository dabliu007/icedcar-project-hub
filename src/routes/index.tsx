import { createFileRoute } from '@tanstack/react-router'
import { SiteHeader } from '@/components/store/site-header'
import { ProductGallery } from '@/components/store/product-gallery'
import { HomeHeadline, HomeHero } from '@/components/store/home-hero'
import { GuaranteeSection, TrustMarquee } from '@/components/store/benefits'
import { TechSpecs } from '@/components/store/story-sections'
import { Comparison, FinalCta } from '@/components/store/comparison-gift'
import { Faq, faqs } from '@/components/store/faq'
import { Reviews } from '@/components/store/reviews'
import { RecentPurchases } from '@/components/store/recent-purchases'
import { WhoWeAre } from '@/components/store/who-we-are'
import { HowItWorks } from '@/components/store/how-it-works'
import { InsideIcedCar } from '@/components/store/inside-icedcar'
import { SiteFooter } from '@/components/store/site-footer'
import { storePricingQuery } from '@/lib/pricing.functions'
import { CartDrawer } from '@/components/store/cart-drawer'
import { MobileStickyCta } from "@/components/store/mobile-sticky-cta"
import { StoreCatalog } from '@/components/store/store-catalog'
import { productContentQuery } from '@/lib/product-content.functions'
import { STORE_INFO } from '@/lib/policies'
import { aggregateRating, faqPage, productOffer } from '@/lib/seo'
import { COMPARE_AT, PRICE } from '@/lib/pricing'
import { formatBRL } from '@/components/store/cart-context'
import { SeoGuide } from '@/components/store/seo-guide'
import { CinematicShowcase, FrontOrRear, LifestyleMoments } from '@/components/store/showcase'
import { Frost } from '@/components/store/motion'

const SITE = 'https://icedcar.com.br'
const title = 'Cooler em Formato de Carro Personalizado com seu Nome | IcedCar'
const description =
  'Cooler em formato de carro personalizado com a cara do seu carro e seu nome na placa. Cooler carro térmico de 45 L (até 60 latas), frete grátis para todo o Brasil e garantia de 2 anos. Presente perfeito para quem ama carros.'
const image = `${SITE}/media/icedcar-main.webp`

export const Route = createFileRoute('/')({
  loader: async ({ context }) => {
    const [products, pricing] = await Promise.all([context.queryClient.ensureQueryData(productContentQuery()), context.queryClient.ensureQueryData(storePricingQuery())])
    return { products, pricing }
  },
  head: ({ loaderData }) => {
    const price = loaderData?.pricing.price ?? PRICE
    const compareAt = loaderData?.pricing.compareAt ?? COMPARE_AT
    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { name: 'keywords', content: 'cooler em formato de carro, cooler formato de carro, cooler carro, cooler de carro personalizado, cooler personalizado, caixa térmica carro, cooler térmico personalizado, cooler com nome na placa, cooler caminhonete, cooler RAM, cooler Hilux, presente para quem ama carros, IcedCar, Ice Car' },
        { name: 'robots', content: 'index, follow, max-image-preview:large, max-snippet:-1' },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:type', content: 'product' },
        { property: 'og:url', content: `${SITE}/` },
        { property: 'og:site_name', content: 'IcedCar' },
        { property: 'og:locale', content: 'pt_BR' },
        { property: 'og:image', content: image },
        { property: 'og:image:alt', content: 'Cooler em formato de carro IcedCar personalizado com nome na placa' },
        { property: 'product:price:amount', content: price.toFixed(2) },
        { property: 'product:price:currency', content: 'BRL' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
        { name: 'twitter:image', content: image },
      ],
      links: [
        { rel: 'canonical', href: `${SITE}/` },
        { rel: 'preload', as: 'image', href: '/media/icedcar-main.webp', fetchPriority: 'high' },
      ],
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Organization',
                '@id': `${SITE}/#organization`,
                name: STORE_INFO.name,
                legalName: STORE_INFO.legalName,
                taxID: STORE_INFO.cnpj,
                url: SITE,
                logo: `${SITE}/brand/icedcar-logo.svg`,
                foundingDate: STORE_INFO.openedAtIso,
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: `${STORE_INFO.address.street}, ${STORE_INFO.address.district}`,
                  addressLocality: STORE_INFO.address.city,
                  addressRegion: STORE_INFO.address.state,
                  postalCode: STORE_INFO.address.zip,
                  addressCountry: 'BR',
                },
              },
              { '@type': 'WebSite', '@id': `${SITE}/#website`, name: 'IcedCar', alternateName: ['Ice Car', 'IcedCar Cooler'], url: SITE, inLanguage: 'pt-BR', publisher: { '@id': `${SITE}/#organization` } },
              {
                '@type': 'Product',
                name: 'Cooler em Formato de Carro Personalizado – IcedCar',
                alternateName: ['Cooler carro personalizado', 'Cooler personalizado com nome na placa', 'Caixa térmica em formato de carro'],
                description,
                image: [image, `${SITE}/media/icedcar-personalizacao.webp`, `${SITE}/media/icedcar-capacidade.webp`],
                sku: 'icedcar-cooler-personalizado',
                category: 'Coolers e caixas térmicas',
                brand: { '@type': 'Brand', name: 'IcedCar' },
                aggregateRating: aggregateRating(),
                offers: productOffer(price, `${SITE}/`),
              },
              faqPage(faqs(formatBRL(price), formatBRL(compareAt))),
            ],
          }),
        },
      ],
    }
  },
  component: Page,
})

function Page() {
  return (
    <>
      <SiteHeader compact personalizeSearch />
      <main>
        <section className="ic-showroom relative overflow-clip">
          <div aria-hidden="true" className="ic-grid-lines absolute inset-0" />
          <Frost count={16} />
          <div className="relative mx-auto max-w-7xl px-4 pt-5 pb-10 md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-start md:gap-12 md:px-6 md:pt-10 md:pb-16">
            <HomeHeadline className="mb-5 md:hidden" />
            <ProductGallery />
            <div className="mt-7 min-w-0 md:mt-0">
              <HomeHeadline className="mb-6 hidden md:block" />
              <HomeHero />
            </div>
          </div>
        </section>
        <TrustMarquee />
        {/* Prova social primeiro: quem já comprou convence mais do que qualquer texto. */}
        <RecentPurchases />
        <CinematicShowcase />
        <Reviews />
        <FrontOrRear />
        <HowItWorks />
        <LifestyleMoments />
        <InsideIcedCar />
        <TechSpecs />
        <Comparison />
        <GuaranteeSection />
        <StoreCatalog query="" />
        <WhoWeAre />
        <SeoGuide />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
      <CartDrawer />
      <MobileStickyCta />
    </>
  )
}
