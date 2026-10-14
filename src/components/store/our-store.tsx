import Image from '@/lib/shims/image'
import { Coffee, MapPin, PackageCheck } from 'lucide-react'
import { STORE_ADDRESS_LINE, STORE_INFO } from '@/lib/policies'
import storePhoto from '@/assets/nossa-loja.webp.asset.json'

const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE_ADDRESS_LINE)}`

export function OurStore() {
  return (
    <section id="nossa-loja" className="scroll-mt-20 bg-white px-5 py-14">
      <div className="mx-auto max-w-5xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-cta">Nossa loja</p>
        <h2 className="mt-3 text-balance text-2xl font-bold leading-tight text-ink md:text-3xl">
          Aqui é loja de verdade — passa lá, o café é por nossa conta
        </h2>

        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-center md:gap-12">
          <div className="relative w-full overflow-hidden rounded-3xl bg-neutral-200 md:flex-1">
            <Image
              src={storePhoto.url}
              alt="Fachada da loja física da IcedCar em Aparecida de Goiânia, com coolers personalizados expostos na vitrine"
              width={1400}
              height={1050}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="h-auto w-full object-cover"
            />
          </div>

          <div className="flex flex-col gap-4 md:flex-1">
            <p className="leading-relaxed text-neutral-700">
              A <strong className="text-ink">IcedCar</strong> não é um site fantasma: temos uma loja física de verdade em{' '}
              <strong className="text-ink">Aparecida de Goiânia (GO)</strong>, que já vive de acessórios automotivos há
              mais de 4 anos. Na vitrine ficam os próprios coolers — RAM, Hilux e vários outros modelos — para você ver,
              tocar e conferir a qualidade de perto antes de escolher o seu.
            </p>
            <p className="leading-relaxed text-neutral-700">
              É lá que cada peça ganha vida: a oficina de produção fica do lado, então você acompanha de perto como o
              seu cooler é moldado, pintado e recebe o nome na placa. Sem intermediário, sem enrolação — quem atende
              você é a própria equipe que fabrica.
            </p>
            <p className="leading-relaxed text-neutral-700">
              Se você é de Goiânia ou arredores, considere este um convite: apareça na loja, ver o cooler do seu carro
              de perto e tomar um café com a gente. Quem vem para conhecer quase sempre sai com um na mão — e quem
              compra de longe pode contar com o nosso <strong className="text-ink">frete grátis para todo o Brasil</strong>.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-cream p-6 ring-1 ring-black/5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-neutral-700">
            <span className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0 text-cta" aria-hidden="true" />
              {STORE_ADDRESS_LINE}
            </span>
            <span className="flex items-center gap-2">
              <PackageCheck className="size-4 shrink-0 text-cta" aria-hidden="true" />
              Atendimento: {STORE_INFO.hours}
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-white hover:bg-neutral-800"
            >
              <MapPin className="size-4" aria-hidden="true" />
              Ver no mapa
            </a>
            <a
              href={`mailto:${STORE_INFO.email}`}
              className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2.5 text-ink hover:bg-ink/5"
            >
              <Coffee className="size-4" aria-hidden="true" />
              Falar com a gente
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
