import { createFileRoute } from '@tanstack/react-router'
import { SiteHeader } from '@/components/store/site-header'
import { ProductPurchase } from '@/components/store/product-purchase'
import { SiteFooter } from '@/components/store/site-footer'
import { CartDrawer } from '@/components/store/cart-drawer'

const SITE = 'https://icedcar.com.br'
const title = 'Personalize seu Cooler com seu Carro | IcedCar'
const description = 'Escolha seu carro, a parte, e a cor e monte seu cooler IcedCar personalizado. A placa com seu nome é brinde.'

type PersonalizarSearch = { sobMedida?: boolean; kit?: number; carro?: string }

export const Route = createFileRoute('/personalizar')({
  validateSearch: (search: Record<string, unknown>): PersonalizarSearch => ({
    // Só entra na URL quando verdadeiro: evita redirecionar /personalizar para ?sobMedida=false.
    sobMedida: search.sobMedida === true || search.sobMedida === 'true' ? true : undefined,
    kit: Number(search.kit) === 1 ? 1 : undefined,
    // Carro escolhido na busca rápida da home; só é usado se existir no catálogo.
    carro: typeof search.carro === 'string' && search.carro.length <= 60 ? search.carro : undefined,
  }),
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
  const { sobMedida, kit, carro } = Route.useSearch()
  return (
    <>
      <SiteHeader compact />
      <main>
        <section className="bg-neutral-50">
          <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-4 md:px-8 md:py-10">
            <ProductPurchase key={`${sobMedida}-${kit}-${carro ?? ''}`} mode="customize" initialManual={sobMedida} initialUnits={kit} initialCar={carro} />
          </div>
        </section>
      </main>
      <SiteFooter />
      <CartDrawer />
    </>
  )
}
