import { createFileRoute } from '@tanstack/react-router'
import { SiteHeader } from '@/components/store/site-header'
import { ProductGallery } from '@/components/store/product-gallery'
import { ProductPurchase } from '@/components/store/product-purchase'
import { TrustMarquee } from '@/components/store/benefits'
import { StorySections, TechSpecs } from '@/components/store/story-sections'
import { Comparison, FinalCta } from '@/components/store/comparison-gift'
import { Faq } from '@/components/store/faq'
import { Reviews } from '@/components/store/reviews'
import { CustomerPhotos } from '@/components/store/customer-photos'
import { UnboxingSection } from '@/components/store/unboxing-section'
import { WhoWeAre } from '@/components/store/who-we-are'
import { OurStore } from '@/components/store/our-store'
import { HowItWorks } from '@/components/store/how-it-works'
import { SiteFooter } from '@/components/store/site-footer'
import { PRICE } from '@/lib/pricing'
import { CartDrawer } from '@/components/store/cart-drawer'
import { MobileStickyCta } from "@/components/store/mobile-sticky-cta"

const SITE = 'https://icecar.com.br'
const title = 'Cooler Personalizado com seu Carro e Nome na Placa | IcedCar'
const description =
  'Cooler térmico personalizado com o seu carro e seu nome na placa. Presente perfeito para quem ama carros. Frete grátis para todo o Brasil e pagamento seguro via Pix.'
const image = `${SITE}/media/icedcar-main.webp`

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      { name: 'keywords', content: 'cooler personalizado, cooler com carro, cooler com nome na placa, cooler caminhonete, cooler RAM, cooler Hilux, presente para quem ama carros, presente criativo, cooler térmico personalizado, IcedCar, Ice Car' },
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
    links: [{ rel: 'canonical', href: `${SITE}/` }],
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Organization',
              name: 'IcedCar',
              url: SITE,
              logo: `${SITE}/brand/icedcar-logo.svg`,
              foundingDate: '2022',
              address: {
                '@type': 'PostalAddress',
                streetAddress: 'Av. V 8, s/n, Quadra 010, Lote 0001, Bairro Ilda',
                addressLocality: 'Aparecida de Goiânia',
                addressRegion: 'GO',
                postalCode: '74935-840',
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
                price: PRICE.toFixed(2),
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
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-7xl md:grid md:grid-cols-[1.35fr_1fr] md:gap-10 md:px-6 md:py-8">
          <ProductGallery />
          <div className="bg-white px-5 pt-6 pb-10 md:px-0 md:pt-0">
            <ProductPurchase />
          </div>
        </section>
        <TrustMarquee />
        <HowItWorks />
        <StorySections />
        <TechSpecs />
        <CustomerPhotos />
        <UnboxingSection />
        <Reviews />
        <WhoWeAre />
        <OurStore />
        <Comparison />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
      <CartDrawer />
      <MobileStickyCta />
    </>
  )
}
