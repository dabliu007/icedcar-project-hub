import { Link } from '@tanstack/react-router'
import { ArrowRight, Gift } from 'lucide-react'
import { formatBRL } from './cart-context'
import { usePricing } from '@/lib/pricing'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import hero from '@/assets/icedcar-store-hero.webp'

export function HomeHero() {
  const { price, compareAt, discount } = usePricing()
  return (
    <section id="comprar" className="relative isolate scroll-mt-40 overflow-hidden bg-store-dark text-store-on-dark">
      <img src={hero} alt="Cooler IcedCar RAM aberto, com bebidas e placa com seu nome" fetchPriority="high" className="store-hero-photo absolute inset-0 h-full w-full object-cover" />
      <div className="store-hero-shade absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto flex min-h-[570px] max-w-7xl items-end px-5 pb-6 pt-64 md:min-h-[500px] md:items-center md:px-8 md:py-10">
        <div className="min-w-0 max-w-lg">
          <p className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase md:mb-4 md:text-xs"><span className="h-px w-6 bg-brand" />Seu carro. Seu nome. Seu IcedCar.</p>
          <h1 className="text-[30px] font-extrabold leading-[1.08] md:text-5xl">Cooler personalizado<br /><span className="text-brand">do seu jeito.</span></h1>
          <p className="mt-2 max-w-sm text-xs leading-5 text-store-on-dark/80 md:mt-4 md:text-sm md:leading-6">Seu carro na arte e seu nome na placa.<br />45 litros para levar sua paixão à resenha.</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 md:mt-6">
            <span className="text-sm text-store-on-dark/60 line-through">{formatBRL(compareAt)}</span>
            <span className="text-xs font-semibold text-store-on-dark">{discount}% OFF</span>
          </div>
          <p className="mt-1 flex items-baseline gap-2"><strong className="font-display text-[34px] md:text-[44px]">{formatBRL(price)}</strong><span className="text-xs text-store-on-dark/70">no Pix</span></p>
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex md:mt-6">
            <Link to="/personalizar" className={cn(buttonVariants(), 'h-12 min-w-0 gap-3 bg-cta px-4 text-sm font-bold text-primary-foreground hover:bg-cta-hover md:px-6')}>Criar meu IcedCar<ArrowRight className="size-4" /></Link>
            <Link to="/" search={{ q: '' }} hash="modelos" className="flex shrink-0 items-center gap-2 text-xs font-semibold underline decoration-store-on-dark/40 underline-offset-4">Ver modelos<ArrowRight className="size-3" /></Link>
          </div>
          <p className="mt-3 flex items-center gap-2 text-[10px] text-store-on-dark/75 md:mt-5 md:text-xs"><Gift className="size-4 shrink-0 text-brand" /><span><strong className="text-store-on-dark">A PLACA É BRINDE!</strong> Nome escolhido no checkout.</span></p>
        </div>
      </div>
    </section>
  )
}
