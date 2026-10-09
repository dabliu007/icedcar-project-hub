import { createFileRoute } from '@tanstack/react-router'
import { SiteHeader } from '@/components/store/site-header'
import { ProductGallery } from '@/components/store/product-gallery'
import { ProductPurchase } from '@/components/store/product-purchase'
import { Benefits, TrustMarquee } from '@/components/store/benefits'
import { StorySections, TechSpecs } from '@/components/store/story-sections'
import { Comparison, FinalCta } from '@/components/store/comparison-gift'
import { Faq } from '@/components/store/faq'
import { Reviews } from '@/components/store/reviews'
import { SiteFooter } from '@/components/store/site-footer'
import { CartDrawer } from '@/components/store/cart-drawer'

const title = 'IcedCar – O cooler personalizado com a cara do seu carro'
const description =
  'Do primeiro gelo à última gelada: personalize seu IcedCar com seu carro e seu nome na placa.'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: Page,
})

function Page() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-6xl md:grid md:grid-cols-2 md:gap-12 md:px-6 md:py-10">
          <ProductGallery />
          <div className="bg-white px-5 pt-6 pb-10 md:px-0 md:pt-0">
            <ProductPurchase />
          </div>
        </section>
        <TrustMarquee />
        <Benefits />
        <StorySections />
        <TechSpecs />
        <Reviews />
        <Comparison />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
      <CartDrawer />
    </>
  )
}
