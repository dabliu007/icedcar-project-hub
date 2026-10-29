import { Link } from '@tanstack/react-router'
import { ArrowRight, Gift } from 'lucide-react'
import { formatBRL } from './cart-context'
import { usePricing } from '@/lib/pricing'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function HomeHero() {
  const { price, compareAt, discount } = usePricing()
  return (
    <section id="comprar" className="relative isolate scroll-mt-40 overflow-hidden bg-store-dark text-store-on-dark">
      <img src="/media/icedcar-main.webp" alt="Cooler IcedCar RAM com bebidas e placa personalizada" fetchPriority="high" className="store-hero-photo absolute inset-0 h-full w-full object-cover" />
      <div className="store-hero-shade absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto flex min-h-[520px] max-w-7xl items-end px-5 pb-7 pt-48 md:min-h-[440px] md:items-center md:px-8 md:py-10">
        <div className="max-w-lg">
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase"><span className="h-px w-6 bg-brand" />Original IcedCar · Feito para você</p>
          <h1 className="text-[32px] font-extrabold leading-[1.08] md:text-5xl">Cooler personalizado<br /><span className="text-brand">com o seu carro.</span></h1>
          <p className="mt-3 max-w-sm text-sm leading-6 text-store-on-dark/75">45 litros de personalidade. Seu carro na arte, seu nome na placa e a resenha sempre gelada.</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="text-sm text-store-on-dark/60 line-through">{formatBRL(compareAt)}</span>
            <span className="text-xs font-semibold text-store-on-dark">{discount}% OFF</span>
          </div>
          <p className="mt-1 flex items-baseline gap-2"><strong className="font-display text-4xl md:text-[42px]">{formatBRL(price)}</strong><span className="text-xs text-store-on-dark/70">no Pix</span></p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <Link to="/personalizar" className={cn(buttonVariants(), 'h-12 gap-3 bg-cta px-6 text-sm font-bold text-primary-foreground hover:bg-cta-hover')}>Personalizar o meu<ArrowRight className="size-4" /></Link>
            <Link to="/" search={{ q: '' }} hash="modelos" className="flex items-center gap-2 text-xs font-semibold underline decoration-store-on-dark/40 underline-offset-4">Ver modelos<ArrowRight className="size-3" /></Link>
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-store-on-dark/75"><Gift className="size-4 text-brand" /><span><strong className="text-store-on-dark">A PLACA É BRINDE!</strong> Nome escolhido no checkout.</span></p>
        </div>
      </div>
    </section>
  )
}
