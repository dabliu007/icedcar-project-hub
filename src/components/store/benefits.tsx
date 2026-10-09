import Image from '@/lib/shims/image'
import { ShieldCheck, Truck, Undo2 } from 'lucide-react'

const marqueeItems = [
  'Frete grátis para todo o Brasil',
  'Garantia de 2 anos',
  'Personalizado com seu carro',
  'Gelado por até 12 horas',
  '7 dias para troca',
  'Pix ou cartão em até 3x',
]

export function TrustMarquee() {
  const items = [...marqueeItems, ...marqueeItems]
  return (
    <div className="overflow-hidden bg-ink py-3" aria-label="Vantagens IcedCar">
      <ul className="flex w-max animate-marquee gap-8 motion-reduce:animate-none">
        {items.map((item, i) => (
          <li
            key={`${item}-${i}`}
            aria-hidden={i >= marqueeItems.length}
            className="flex items-center gap-8 text-xs font-bold uppercase tracking-wider whitespace-nowrap text-white"
          >
            {item}
            <span className="size-1.5 rounded-full bg-cta" aria-hidden="true" />
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Benefits() {
  return (
    <section className="bg-ink" aria-labelledby="beneficios-title">
      <h2 id="beneficios-title" className="sr-only">
        Muito mais que um cooler
      </h2>
      <div className="mx-auto max-w-xl px-5 sm:px-0">
        <Image
          src="/media/muito-mais-que-um-cooler.webp"
          alt="Muito mais que um cooler: gelado por até 12 horas, até 60 latas em 45 litros, seu modelo de carro com seu nome na placa e 2 anos de garantia"
          width={1150}
          height={1367}
          sizes="(min-width: 640px) 576px, 100vw"
          className="h-auto w-full rounded-3xl sm:rounded-none"
        />
      </div>
    </section>
  )
}

export function GuaranteeSection() {
  return (
    <section className="border-y border-black/5 bg-cream px-5 py-14">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 rounded-3xl border border-success/20 bg-white p-6 text-center shadow-sm md:flex-row md:text-left">
        <span className="flex size-20 shrink-0 flex-col items-center justify-center rounded-full bg-success text-white shadow-lg shadow-success/30">
          <span className="text-2xl font-bold leading-none">7</span>
          <span className="text-[10px] font-bold uppercase">dias</span>
        </span>
        <div>
          <h2 className="text-balance text-xl font-bold text-ink">Risco zero para você</h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Recebeu e não curtiu? Você tem 7 dias para pedir troca ou devolução, sem burocracia. E ainda conta com 2
            anos de garantia contra defeitos de fabricação.
          </p>
          <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs font-semibold text-ink md:justify-start">
            <li className="flex items-center gap-1.5">
              <Undo2 className="size-4 text-success" aria-hidden="true" />
              Troca fácil
            </li>
            <li className="flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-success" aria-hidden="true" />
              Garantia 2 anos
            </li>
            <li className="flex items-center gap-1.5">
              <Truck className="size-4 text-success" aria-hidden="true" />
              Rastreio por e-mail
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
