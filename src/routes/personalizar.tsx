import { createFileRoute } from '@tanstack/react-router'
import { SiteHeader } from '@/components/store/site-header'
import { ProductGallery } from '@/components/store/product-gallery'
import { ProductPurchase } from '@/components/store/product-purchase'
import { SiteFooter } from '@/components/store/site-footer'
import { CartDrawer } from '@/components/store/cart-drawer'

const SITE = 'https://www.icecar.com.br'
const title = 'Personalize seu Cooler com seu Carro | IcedCar'
const description = 'Escolha seu carro, a parte, e a cor e monte seu cooler IcedCar personalizado. A placa com seu nome é brinde.'

export const Route = createFileRoute('/personalizar')({
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: `${SITE}/personalizar` },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [{ rel: 'canonical', href: `${SITE}/personalizar` }],
  }),
  component: PersonalizarPage,
})

function PersonalizarPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-7xl md:grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-10 md:px-6 md:py-8">
          <div className="min-w-0"><ProductGallery /></div>
          <div className="min-w-0 bg-white px-5 pt-6 pb-10 md:px-0 md:pt-0">
            <ProductPurchase mode="customize" />
          </div>
        </section>
      </main>
      <SiteFooter />
      <CartDrawer />
    </>
  )
}
