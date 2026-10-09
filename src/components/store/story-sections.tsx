import Image from '@/lib/shims/image'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

function StoryBlock({
  eyebrow,
  title,
  children,
  media,
  reverse = false,
}: {
  eyebrow: string
  title: string
  children: React.ReactNode
  media: React.ReactNode
  reverse?: boolean
}) {
  return (
    <div className={cn('flex flex-col gap-6 md:items-center md:gap-14', reverse ? 'md:flex-row-reverse' : 'md:flex-row')}>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-neutral-100 md:flex-1">{media}</div>
      <div className="flex flex-col gap-3 md:flex-1">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-cta">{eyebrow}</p>
        <h2 className="text-balance text-2xl font-bold leading-tight text-ink md:text-3xl">{title}</h2>
        <p className="leading-relaxed text-neutral-600">{children}</p>
      </div>
    </div>
  )
}

export function StorySections() {
  return (
    <section id="produto" className="scroll-mt-20 px-5 py-14">
      <div className="mx-auto flex max-w-5xl flex-col gap-14">
        <StoryBlock
          eyebrow="O centro da resenha"
          title="Feito para quem leva a resenha a sério"
          media={
            <Image
              src="/media/99f14358-90d0-4699-b697-419cdfd5d67b.webp"
              alt="Amigos reunidos no churrasco em volta do IcedCar"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          }
        >
          O IcedCar transforma qualquer churrasco ou fim de semana em algo diferente. Além de manter as bebidas
          geladas, ele vira aquele detalhe que todo mundo quer chegar perto, abrir e comentar.
        </StoryBlock>

        <StoryBlock
          reverse
          eyebrow="100% personalizado"
          title="O seu carro. Do seu jeito."
          media={
            <video
              src="/media/icedcar-personalizado.mp4"
              poster="/media/icedcar-video-poster.webp"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              tabIndex={-1}
              className="absolute inset-0 size-full object-cover"
            />
          }
        >
          Escolha o seu modelo e coloque seu nome na placa. Não é só um cooler: é uma peça com a sua cara para a
          garagem, a área gourmet ou o espaço do churrasco.
        </StoryBlock>

        <StoryBlock
          eyebrow="Prepare-se"
          title={'Todo mundo vai perguntar: “Onde você comprou isso?”'}
          media={
            <Image
              src="/media/4e4785a5-d1e9-4474-88cc-da2e5ef7a655.webp"
              alt="IcedCar cheio de bebidas geladas"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          }
        >
          Encha de gelo, coloque as bebidas e deixe o resto acontecer. No churrasco com os amigos, no encontro de
          carros ou no domingo em família, ele é sempre o assunto.
        </StoryBlock>
      </div>
    </section>
  )
}

export function TechSpecs() {
  return (
    <section className="bg-ink pb-10 text-white" aria-labelledby="ficha-tecnica-title">
      <h2 id="ficha-tecnica-title" className="sr-only">
        Ficha técnica
      </h2>
      <div className="mx-auto max-w-xl px-5 sm:px-0">
        <Image
          src="/media/ficha-tecnica.webp"
          alt="Ficha técnica do IcedCar: capacidade de 45 litros, até 60 latas, conserva o gelo por até 12 horas, dimensões 65 × 40 × 38 cm, estrutura rígida e personalização com carro e placa com seu nome"
          width={1141}
          height={1378}
          sizes="(min-width: 640px) 576px, 100vw"
          className="h-auto w-full rounded-3xl sm:rounded-none"
        />
        <div className="px-5">
          <a
            href="#comprar"
            className="mt-6 flex h-14 items-center justify-center gap-2 rounded-2xl bg-cta font-bold uppercase tracking-wide text-white transition-colors hover:bg-cta-hover"
          >
            Quero o meu IcedCar
            <ArrowRight className="size-5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
