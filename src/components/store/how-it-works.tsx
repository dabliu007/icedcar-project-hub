import Image from '@/lib/shims/image'
import { ArrowRight, Car, PenLine, PackageCheck, Truck } from 'lucide-react'
import passoAPasso from '@/assets/passo-a-passo.webp.asset.json'
import { Reveal } from './motion'

const steps = [
  {
    icon: Car,
    title: 'Escolha o seu carro',
    text: 'Selecione a marca, o modelo e o ano, e diga se quer a parte frontal ou traseira do veículo.',
  },
  {
    icon: PenLine,
    title: 'Personalize a placa',
    text: 'Escreva o nome que vai aparecer na placa do seu IcedCar. É assim que ele fica com a sua cara.',
  },
  {
    icon: PackageCheck,
    title: 'A gente produz',
    text: 'Cada peça é moldada, pintada e personalizada na nossa oficina, uma a uma, e conferida antes de sair.',
  },
  {
    icon: Truck,
    title: 'Receba em casa',
    text: 'Embalamos com cuidado e enviamos com frete grátis para todo o Brasil, direto até a sua porta.',
  },
]

export function HowItWorks() {
  return (
    <section id="passo-a-passo" className="scroll-mt-20 bg-store-soft px-5 py-16 md:py-20" aria-labelledby="passo-a-passo-title">
      <div className="mx-auto max-w-5xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-cta">Passo a passo</p>
        <h2 id="passo-a-passo-title" className="mt-3 text-balance text-2xl font-bold leading-tight text-ink md:text-3xl">
          Como o seu IcedCar é feito
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-neutral-600">
          Do pedido à entrega, tudo acontece aqui dentro. É simples: você escolhe, a gente transforma o seu carro em um
          cooler e envia com frete grátis para todo o Brasil.
        </p>

        <div className="mx-auto mt-7 max-w-xl sm:px-0">
          <Image
            src={passoAPasso.url}
            alt="Infográfico IcedCar: como é feito o seu cooler personalizado, do seu pedido até a entrega na sua casa — compra no site, confirmação do pedido, produção personalizada, controle de qualidade, embalagem segura, envio e entrega na sua casa"
            width={1024}
            height={1536}
            sizes="(min-width: 640px) 576px, 100vw"
            className="h-auto w-full rounded-3xl"
          />
        </div>

        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <Reveal
              as="li"
              key={step.title}
              delay={index * 100}
              className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl bg-white p-6 ring-1 ring-black/5 transition-shadow hover:shadow-[0_24px_50px_-28px_rgba(15,20,35,0.45)]"
            >
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-[image:var(--gradient-cta)] transition-transform duration-500 group-hover:scale-x-100" />
              <span
                aria-hidden="true"
                className="absolute right-4 top-4 text-3xl font-black leading-none text-cta/15"
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="flex size-11 items-center justify-center rounded-xl bg-graphite">
                <step.icon className="size-6 text-cta" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-bold text-ink">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        <div className="mt-10">
          <a
            href="#comprar"
            className="flex h-14 items-center justify-center gap-2 rounded-2xl ic-cta font-bold uppercase tracking-wide text-white md:mx-auto md:max-w-sm"
          >
            Quero personalizar o meu
            <ArrowRight className="size-5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
