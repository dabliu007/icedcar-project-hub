import { useEffect, useState } from 'react'
import { ArrowRight, Box, CarFront, ChevronDown, Maximize, ShieldCheck, Snowflake, Wine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function TechSpecs() {
  const specifications = [
    { icon: Box, label: 'Capacidade', value: '45 litros' },
    { icon: Wine, label: 'Armazenamento', value: 'Até 60 latas' },
    { icon: Snowflake, label: 'Conservação com gelo', value: 'Até 12 horas' },
    { icon: ShieldCheck, label: 'Material', value: 'Estrutura rígida' },
    { icon: CarFront, label: 'Personalização', value: 'Carro + sua placa' },
    { icon: Maximize, label: 'Largura × profundidade × altura', value: '65 × 40 × 38 cm' },
  ]

  const [open, setOpen] = useState(false)

  // Quem chega pelo link "Conheça o IcedCar" (#produto) encontra a ficha já aberta.
  useEffect(() => {
    const openIfLinked = () => {
      if (window.location.hash === '#produto') setOpen(true)
    }
    openIfLinked()
    window.addEventListener('hashchange', openIfLinked)
    return () => window.removeEventListener('hashchange', openIfLinked)
  }, [])

  return (
    <section id="produto" className="scroll-mt-20 bg-background px-5 py-4 md:py-6" aria-labelledby="ficha-tecnica-title">
      <div className="mx-auto max-w-4xl">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-h-12 w-full items-center justify-between gap-3 border-t border-border py-3 text-left"
        >
          <span id="ficha-tecnica-title" className="text-base font-semibold text-foreground md:text-lg">
            Ficha técnica
          </span>
          <ChevronDown
            className={cn('size-5 shrink-0 text-cta transition-transform duration-200', open && 'rotate-180')}
            aria-hidden="true"
          />
        </button>
        {open ? (
          <div className="pb-2">
            <dl className="grid min-w-0 grid-cols-2 gap-x-5 md:grid-cols-3">
              {specifications.map(({ icon: Icon, label, value }) => (
                <div key={label} className="min-w-0 border-b border-border py-5">
                  <Icon className="mb-3 size-5 text-cta" aria-hidden="true" />
                  <dt className="text-xs leading-relaxed text-muted-foreground">{label}</dt>
                  <dd className="mt-1 text-base font-bold leading-snug text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              Seu modelo de carro, na versão frontal ou traseira, com seu nome na placa.
            </p>
            <Button
              render={<a href="#comprar" />}
              className="mt-6 h-14 w-full max-w-sm gap-2 bg-cta px-4 font-bold text-primary-foreground hover:bg-cta-hover"
            >
              Quero o meu IcedCar
              <ArrowRight className="size-5" aria-hidden="true" />
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  )
}
