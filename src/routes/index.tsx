import { createFileRoute } from '@tanstack/react-router'
import { SiteHeader } from '@/components/store/site-header'
import { ProductGallery } from '@/components/store/product-gallery'
import { HomeHeadline, HomeHero } from '@/components/store/home-hero'
import { GuaranteeSection, TrustMarquee } from '@/components/store/benefits'
import { TechSpecs } from '@/components/store/story-sections'
import { Comparison, FinalCta } from '@/components/store/comparison-gift'
import { Faq } from '@/components/store/faq'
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

const SITE = 'https://icedcar.com.br'
const title = 'Cooler em Formato de Carro Personalizado com seu Nome | IcedCar'
const description =
  'Cooler em formato de carro personalizado com a cara do seu carro e seu nome na placa. Cooler carro térmico, original da IcedCar, presente perfeito para quem ama carros. Frete grátis para todo o Brasil e pagamento seguro via Pix.'
const image = `${SITE}/media/icedcar-main.webp`

export const Route = createFileRoute('/')({
  loader: async ({ context }) => {
    const [products, pricing] = await Promise.all([context.queryClient.ensureQueryData(productContentQuery()), context.queryClient.ensureQueryData(storePricingQuery())])
    return { products, pricing }
  },
  head: ({ loaderData }) => ({
    meta: [
      { title },
      { name: 'description', content: description },
      { name: 'keywords', content: 'cooler em formato de carro, cooler formato de carro, cooler carro, cooler de carro personalizado, caixa térmica carro, cooler personalizado, cooler com carro, cooler com nome na placa, cooler caminhonete, cooler RAM, cooler Hilux, presente para quem ama carros, presente criativo, cooler térmico personalizado, IcedCar, Ice Car' },
      { name: 'robots', content: 'index, follow, max-image-preview:large' },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'product' },
      { property: 'og:url', content: `${SITE}/` },
      { property: 'og:site_name', content: 'IcedCar' },
      { property: 'og:locale', content: 'pt_BR' },
      { property: 'og:image', content: image },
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
            { '@type': 'WebSite', name: 'IcedCar', url: SITE, inLanguage: 'pt-BR' },
            {
              '@type': 'Product',
              name: 'IcedCar – Cooler personalizado com seu carro e nome na placa',
              description,
              image: [image],
              brand: { '@type': 'Brand', name: 'IcedCar' },
              offers: {
                '@type': 'Offer',
                url: `${SITE}/`,
                priceCurrency: 'BRL',
                price: loaderData?.pricing.price.toFixed(2),
                availability: 'https://schema.org/InStock',
                itemCondition: 'https://schema.org/NewCondition',
                shippingDetails: {
                  '@type': 'OfferShippingDetails',
                  shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'BRL' },
                  shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BR' },
                },
              },
            },
          ],
        }),
      },
    ],
  }),
  component: Page,
})

function Page() {
  return (
    <>
      <SiteHeader compact personalizeSearch />
      <main>
        <section className="mx-auto max-w-7xl px-4 pt-4 pb-8 md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-start md:gap-12 md:px-6 md:pt-8 md:pb-12">
          <HomeHeadline className="mb-4 md:hidden" />
          <ProductGallery />
          <div className="mt-6 min-w-0 md:mt-0">
            <HomeHeadline className="mb-5 hidden md:block" />
            <HomeHero />
          </div>
        </section>
        <TrustMarquee />
        {/* Prova social primeiro: quem já comprou convence mais do que qualquer texto. */}
        <RecentPurchases />
        <Reviews />
        <HowItWorks />
        <InsideIcedCar />
        <TechSpecs />
        <Comparison />
        <GuaranteeSection />
        <StoreCatalog query="" />
        <WhoWeAre />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
      <CartDrawer />
      <MobileStickyCta />
    </>
  )
}
