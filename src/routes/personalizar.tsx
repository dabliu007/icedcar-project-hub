import { createFileRoute } from '@tanstack/react-router'
import { SiteHeader } from '@/components/store/site-header'
import { ProductGallery } from '@/components/store/product-gallery'
import { ProductPurchase } from '@/components/store/product-purchase'
import { SiteFooter } from '@/components/store/site-footer'
import { CartDrawer } from '@/components/store/cart-drawer'

const title = 'Personalize seu cooler IcedCar | Seu carro + seu nome na placa'
const description =
  'Monte o seu IcedCar: escolha o carro, a cor, a frente ou traseira e o nome na placa. Veja a prévia na hora e compre com frete grátis.'

export const Route = createFileRoute('/personalizar')({
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: 'https://icecar.com.br/personalizar' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [{ rel: 'canonical', href: 'https://icecar.com.br/personalizar' }],
  }),
  component: PersonalizarPage,
})

function PersonalizarPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-7xl md:grid md:grid-cols-[1.35fr_1fr] md:gap-10 md:px-6 md:py-8">
          <div className="hidden md:block">
            <ProductGallery showDiscount={false} />
          </div>
          <div className="bg-white px-5 pt-6 pb-10 md:px-0 md:pt-0">
            <ProductPurchase mode="customize" />
          </div>
        </section>
      </main>
      <SiteFooter />
      <CartDrawer />
    </>
  )
}
