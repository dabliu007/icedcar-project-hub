import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, CarFront, ChevronDown, Gift, Search, ShieldCheck, SlidersHorizontal, Snowflake, Truck } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { CAR_PAGES } from '@/lib/car-pages'
import { filterStoreCatalog, type CatalogCategory } from '@/lib/store-catalog'
import { usePricing } from '@/lib/pricing'
import { cn } from '@/lib/utils'
import { formatBRL } from './cart-context'
import amarok from '@/assets/icedcar-amarok-hero.webp.asset.json'

const categories: { value: CatalogCategory; label: string }[] = [
  { value: 'todos', label: 'Todos os modelos' },
  { value: 'caminhonete', label: 'Caminhonetes' },
  { value: 'carro', label: 'Carros' },
]

export function StoreShoppingBenefits() {
  return (
    <section aria-label="Vantagens IcedCar" className="border-b border-border bg-background">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-5 px-5 py-6 md:grid-cols-4 md:px-8">
        {[
          { icon: Truck, title: 'Frete grátis', text: 'Opção para todo o Brasil' },
          { icon: Gift, title: 'Placa personalizada', text: 'Seu nome na placa é brinde' },
          { icon: Snowflake, title: '45 litros · até 60 latas', text: 'Conservação por até 12h' },
          { icon: ShieldCheck, title: 'Loja oficial IcedCar', text: 'Compra com pagamento seguro' },
        ].map(({ icon: Icon, title, text }) => <div key={title} className="flex min-w-0 items-center gap-3"><Icon className="size-6 shrink-0 text-brand" strokeWidth={1.5} /><div><h2 className="font-sans text-xs font-bold md:text-sm">{title}</h2><p className="mt-1 text-[10px] text-muted-foreground md:text-xs">{text}</p></div></div>)}
      </div>
    </section>
  )
}

export function StoreCatalog({ query }: { query: string }) {
  const [category, setCategory] = useState<CatalogCategory>('todos')
  const [expanded, setExpanded] = useState(false)
  const { price, compareAt, discount } = usePricing()
  useEffect(() => { setCategory('todos'); setExpanded(false) }, [query])
  const models = filterStoreCatalog(query, category)
  const visible = query || expanded || category !== 'todos' ? models : models.slice(0, 4)

  return (
    <section id="modelos" className="scroll-mt-44 bg-store-soft py-9 md:scroll-mt-40 md:py-12" aria-labelledby="catalog-title">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="mb-2 text-[10px] font-semibold uppercase text-brand">Coleção automotiva</p><h2 id="catalog-title" className="text-2xl font-bold md:text-3xl">Encontre o cooler do seu carro</h2><p className="mt-2 text-sm text-muted-foreground">Escolha seu modelo. A cor, o ano e os detalhes ficam por sua conta.</p></div>
          <Link to="/personalizar" className="inline-flex items-center gap-2 text-xs font-semibold hover:text-brand">Meu modelo é outro<ArrowRight className="size-4" /></Link>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex max-w-full items-center gap-1 overflow-x-auto" aria-label="Categorias de veículos">
            {categories.map(({ value, label }) => <Button key={value} variant="ghost" aria-pressed={category === value} onClick={() => { setCategory(value); setExpanded(false) }} className={cn('h-9 px-3 text-xs', category === value && 'bg-store-dark text-store-on-dark hover:bg-store-dark hover:text-store-on-dark')}>{value === 'todos' && <SlidersHorizontal className="size-3.5" />}{label}</Button>)}
          </div>
          <span className="text-xs text-muted-foreground" aria-live="polite">{models.length} modelos{query && ` para “${query}”`}</span>
        </div>
        {visible.length > 0 ? <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {visible.map((car) => {
            const label = car.brand === car.name ? car.name : `${car.brand} ${car.name}`
            const photo = car.slug === 'amarok' ? amarok.url : '/media/icedcar-main.webp'
            return <article key={car.slug} className="group min-w-0 overflow-hidden rounded-md border border-border bg-card transition-colors hover:border-brand/50">
              <Link to="/cooler-personalizado/$modelo" params={{ modelo: car.slug }} aria-label={`Ver cooler ${label}`} className="relative block aspect-square overflow-hidden bg-muted">
                <img src={photo} alt={`Exemplo do cooler IcedCar${car.slug === 'amarok' ? ' Amarok' : ' da linha automotiva'}`} loading="lazy" width={400} height={400} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" />
                <span className="absolute left-2 top-2 rounded bg-background/95 px-2 py-1 text-[10px] font-bold text-success md:left-3 md:top-3">{discount}% OFF</span>
                <span className="absolute inset-x-0 bottom-0 bg-store-dark/85 px-2 py-1.5 text-center text-[9px] text-store-on-dark">{car.slug === 'amarok' ? 'Exemplo de personalização' : 'Foto exemplo da linha IcedCar'}</span>
              </Link>
              <div className="p-3 md:p-4">
                <p className="text-[9px] uppercase text-muted-foreground md:text-[10px]">IcedCar · 45 litros</p>
                <Link to="/cooler-personalizado/$modelo" params={{ modelo: car.slug }} className="mt-1.5 block min-h-20 text-sm font-bold leading-5 hover:text-brand md:min-h-12 md:text-base">Cooler personalizado<br />{label}</Link>
                <p className="mt-3 text-[11px] text-muted-foreground line-through">{formatBRL(compareAt)}</p>
                <p className="mt-0.5 text-xl font-extrabold md:text-2xl">{formatBRL(price)}</p>
                <p className="text-[10px] text-muted-foreground">à vista no Pix</p>
                <p className="mt-3 flex items-center gap-1.5 text-[10px] font-medium text-success"><Gift className="size-3.5 shrink-0" />Placa com nome grátis</p>
                <Link to="/cooler-personalizado/$modelo" params={{ modelo: car.slug }} className={cn(buttonVariants({ variant: 'outline' }), 'mt-4 h-10 w-full min-w-0 gap-1 border-brand/40 px-2 text-xs font-semibold text-brand hover:border-brand hover:bg-brand/5 hover:text-brand')}>Escolher modelo<ArrowRight className="size-3.5" /></Link>
              </div>
            </article>
          })}
        </div> : <div className="flex flex-col items-center py-12 text-center"><Search className="mb-4 size-8 text-muted-foreground" /><h3 className="text-lg font-bold">Não encontramos esse modelo</h3><p className="mt-2 max-w-sm text-sm text-muted-foreground">Você pode escolher outros veículos na personalização.</p><Link to="/personalizar" className={cn(buttonVariants(), 'mt-5 h-11 bg-cta px-5 text-primary-foreground hover:bg-cta-hover')}>Buscar meu carro<ArrowRight /></Link></div>}
        {!query && category === 'todos' && !expanded && models.length > visible.length && <div className="mt-7 text-center"><Button variant="outline" onClick={() => setExpanded(true)} className="h-11 gap-3 bg-background px-6">Ver todos os {CAR_PAGES.length} modelos<ChevronDown className="size-4" /></Button></div>}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          <div className="flex items-center gap-3"><CarFront className="size-6 text-brand" /><div><h3 className="font-sans text-sm font-bold">Seu carro não está aqui?</h3><p className="mt-1 text-xs text-muted-foreground">Mais marcas e modelos disponíveis na personalização.</p></div></div>
          <Link to="/personalizar" className="inline-flex items-center gap-2 text-xs font-semibold text-brand">Encontrar meu veículo<ArrowRight className="size-4" /></Link>
        </div>
      </div>
    </section>
  )
}