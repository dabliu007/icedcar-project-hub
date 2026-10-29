import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { formatBRL } from './cart-context'
import { usePricing } from '@/lib/pricing'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import heroPortrait from '@/assets/hero-showroom-portrait.webp.asset.json'
import heroLandscape from '@/assets/hero-showroom-landscape.webp.asset.json'

export function HomeHero() {
  const { price, compareAt, discount } = usePricing()
  return (
    <section id="comprar" className="relative isolate scroll-mt-40 overflow-hidden bg-store-dark text-store-on-dark">
      <picture>
        <source media="(max-width: 767px)" srcSet={heroPortrait.url} />
        <source media="(min-width: 768px)" srcSet={heroLandscape.url} />
        <img src={heroLandscape.url} alt="Showroom IcedCar com coolers personalizados de RAM, Hilux e Amarok" fetchPriority="high" className="store-hero-photo absolute inset-0 h-full w-full object-cover" />
      </picture>
      <div className="store-hero-shade absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto flex min-h-[540px] max-w-7xl items-end px-5 pb-5 pt-60 md:min-h-[500px] md:items-center md:px-8 md:py-10">
        <div className="w-full min-w-0 max-w-lg">
          <p className="mb-4 hidden items-center gap-2 text-xs font-semibold uppercase md:flex"><span className="h-px w-6 bg-brand" />Seu carro. Seu nome. Seu IcedCar.</p>
          <h1 className="text-[30px] font-extrabold leading-[1.08] md:text-5xl"><span className="md:hidden">Seu carro. Seu nome.<br /><span className="text-brand">Seu cooler.</span></span><span className="hidden md:inline">Cooler personalizado<br /><span className="text-brand">do seu jeito.</span></span></h1>
          <p className="mt-2 max-w-sm text-xs leading-5 text-store-on-dark/80 md:mt-4 md:text-sm md:leading-6">Seu carro na arte e seu nome na placa.<br />45 litros para levar sua paixão à resenha.</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-store-on-dark/60 md:mt-6">
            <span className="line-through md:text-sm">{formatBRL(compareAt)}</span>
            <span className="md:font-semibold md:text-store-on-dark">{discount}% OFF</span>
          </div>
          <p className="mt-1 flex items-baseline gap-2"><strong className="font-display text-[34px] md:text-[44px]">{formatBRL(price)}</strong><span className="text-xs text-store-on-dark/70">no Pix</span></p>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)] items-center gap-1 md:mt-6 md:flex md:gap-4">
            <Link to="/personalizar" className={cn(buttonVariants(), 'h-12 w-full min-w-0 gap-3 bg-cta px-4 text-sm font-bold text-primary-foreground hover:bg-cta-hover md:w-auto md:px-6')}>Criar meu IcedCar<ArrowRight className="size-4 shrink-0" /></Link>
            <Link to="/" search={{ q: '' }} hash="modelos" className="flex min-h-10 items-center justify-center gap-2 text-xs font-semibold underline decoration-store-on-dark/40 underline-offset-4 md:justify-start">Ver modelos<ArrowRight className="size-3 shrink-0" /></Link>
          </div>
        </div>
      </div>
    </section>
  )
}
