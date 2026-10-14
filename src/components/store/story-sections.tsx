import Image from '@/lib/shims/image'
import { ArrowRight, Box, CarFront, Maximize, ShieldCheck, Snowflake, Wine } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import techSpecsImage from '@/assets/ficha-tecnica-ram.webp.asset.json'
import centroResenhaImage from '@/assets/centro-da-resenha.webp.asset.json'
import praiaImage from '@/assets/praia-chandon.webp.asset.json'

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
              src={centroResenhaImage.url}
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
              src={praiaImage.url}
              alt="IcedCar personalizado na praia, cheio de espumante gelado, com duas taças"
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
  const specifications = [
    { icon: Box, label: 'Capacidade', value: '45 litros' },
    { icon: Wine, label: 'Armazenamento', value: 'Até 60 latas' },
    { icon: Snowflake, label: 'Conservação com gelo', value: 'Até 12 horas' },
    { icon: ShieldCheck, label: 'Material', value: 'Estrutura rígida' },
    { icon: CarFront, label: 'Personalização', value: 'Carro + sua placa' },
    { icon: Maximize, label: 'Largura × profundidade × altura', value: '65 × 40 × 38 cm' },
  ]

  return (
    <section className="bg-background px-5 py-12 md:py-16" aria-labelledby="ficha-tecnica-title">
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
              render={<a href="#comprar" />}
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
