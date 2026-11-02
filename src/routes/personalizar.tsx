import { createFileRoute } from '@tanstack/react-router'
import { SiteHeader } from '@/components/store/site-header'
import { ProductPurchase } from '@/components/store/product-purchase'
import { SiteFooter } from '@/components/store/site-footer'
import { CartDrawer } from '@/components/store/cart-drawer'

const SITE = 'https://www.icecar.com.br'
const title = 'Personalize seu Cooler com seu Carro | IcedCar'
const description = 'Escolha seu carro, a parte, e a cor e monte seu cooler IcedCar personalizado. A placa com seu nome é brinde.'

export const Route = createFileRoute('/personalizar')({
  validateSearch: (search: Record<string, unknown>): { sobMedida?: boolean; kit?: number } => ({ sobMedida: search.sobMedida === true || search.sobMedida === 'true', kit: [1, 2, 3].includes(Number(search.kit)) ? Number(search.kit) : undefined }),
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
  const { sobMedida, kit } = Route.useSearch()
  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-neutral-50"><div className="mx-auto w-full max-w-2xl px-5 py-8 md:px-6 md:py-10">
          <ProductPurchase key={`${sobMedida}-${kit}`} mode="customize" initialManual={sobMedida} initialUnits={kit} /></div>
        </section>
      </main>
      <SiteFooter />
      <CartDrawer />
    </>
  )
}
