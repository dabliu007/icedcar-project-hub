import { Link } from '@tanstack/react-router'
import Image from '@/lib/shims/image'
import { ArrowRight, Box, CarFront, Maximize, ShieldCheck, Snowflake, Wine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import techSpecsImage from '@/assets/ficha-tecnica-ram.webp.asset.json'

export function TechSpecs() {
  const specifications = [
    { icon: Box, label: 'Capacidade', value: '45 litros' },
    { icon: Wine, label: 'Armazenamento', value: 'Até 60 latas' },
    { icon: Snowflake, label: 'Conservação com gelo', value: 'Até 12 horas' },
    { icon: ShieldCheck, label: 'Material', value: 'Estrutura rígida' },
    { icon: CarFront, label: 'Personalização', value: 'Carro + sua placa' },
    { icon: Maximize, label: 'Largura × profundidade × altura', value: '65 × 40 × 38 cm' },
  ]

  return (
    <section id="produto" className="scroll-mt-20 bg-background px-5 py-12 md:py-16" aria-labelledby="ficha-tecnica-title">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 md:mb-8">
          <p className="mb-2 text-xs font-bold uppercase text-cta">Seu IcedCar em detalhes</p>
          <h2 id="ficha-tecnica-title" className="text-2xl font-bold text-foreground md:text-3xl">
            Ficha técnica
          </h2>
        </div>
        <div className="grid min-w-0 gap-7 md:grid-cols-2 md:items-center md:gap-10">
          <Image
            src={techSpecsImage.url}
            alt="Ficha técnica do IcedCar RAM: cooler aberto, acabamento das lanternas e placa personalizada, com dimensões de 65 cm de largura, 40 cm de profundidade e 38 cm de altura"
            width={1142}
            height={1378}
            sizes="(min-width: 768px) 492px, calc(100vw - 40px)"
            className="mx-auto h-auto w-full max-w-lg rounded-2xl"
          />
          <div className="min-w-0">
            <dl className="grid grid-cols-2 gap-x-5">
              {specifications.map(({ icon: Icon, label, value }) => (
                <div key={label} className="min-w-0 border-b border-border py-5 first:pt-0 [&:nth-child(2)]:pt-0">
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
              nativeButton={false}
              render={<Link to="/personalizar" />}
              className="mt-6 h-14 w-full gap-2 bg-cta px-4 font-bold text-primary-foreground hover:bg-cta-hover"
            >
              Quero o meu IcedCar
              <ArrowRight className="size-5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
