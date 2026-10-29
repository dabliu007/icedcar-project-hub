import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { SiteHeader } from '@/components/store/site-header'
import { SiteFooter } from '@/components/store/site-footer'
import { CartDrawer } from '@/components/store/cart-drawer'
import { StoreCatalog } from '@/components/store/store-catalog'
import { STORE_BRANDS } from '@/lib/store-catalog'
import { productContentQuery } from '@/lib/product-content.functions'

export const Route = createFileRoute('/categorias')({
  loader: ({ context }) => context.queryClient.ensureQueryData(productContentQuery()),
  validateSearch: (search: Record<string, unknown>): { marca?: string; q?: string } => ({
    marca: typeof search.marca === 'string' && STORE_BRANDS.includes(search.marca) ? search.marca : undefined,
    q: typeof search.q === 'string' ? search.q.slice(0, 100) : undefined,
  }),
  head: () => ({
    meta: [
      { title: 'Categorias de Coolers por Marca e Modelo | IcedCar' },
      { name: 'description', content: 'Encontre seu cooler personalizado por marca: Toyota, RAM, Volkswagen, Chevrolet, Ford, Fiat e Honda. Ou solicite seu veículo sob medida.' },
      { property: 'og:title', content: 'Coolers por Marca e Modelo | IcedCar' },
      { property: 'og:description', content: 'Sua paixão por carros, em um cooler personalizado. Explore as marcas e encontre seu modelo.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [{ rel: 'canonical', href: 'https://www.icecar.com.br/categorias' }],
  }),
  component: CategoriesPage,
})

function CategoriesPage() {
  const { marca, q } = Route.useSearch()
  return <><SiteHeader /><main>
    <div className="mx-auto max-w-7xl px-5 py-6 md:px-8 md:py-9">
      <nav aria-label="Navegação estrutural" className="mb-4 flex items-center gap-2 text-xs text-muted-foreground"><Link to="/">Início</Link><ChevronRight className="size-3" /><span>Categorias</span></nav>
      <p className="text-xs font-bold uppercase text-brand">A garagem IcedCar</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">Um cooler para cada paixão.</h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">Caminhonetes e carros. Clássicos ou atuais. Encontre o seu modelo e deixe cada detalhe com a sua cara.</p>
    </div>
    <StoreCatalog query={q ?? ''} initialBrand={marca} showAll />
  </main><SiteFooter /><CartDrawer /></>
}