import Image from '@/lib/shims/image'
import { Clock, MapPin, PackageCheck, Truck } from 'lucide-react'
import { STORE_ADDRESS_LINE, STORE_INFO } from '@/lib/policies'
import teamPhoto from '@/assets/quem-somos-equipe.webp.asset.json'

const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE_ADDRESS_LINE)}`

const facts = [
  {
    icon: Clock,
    title: `Desde ${STORE_INFO.openedAt.slice(-4)} no mercado`,
    text: 'Fabricação e venda direta, sem revendedor no meio do caminho.',
  },
  {
    icon: MapPin,
    title: `${STORE_INFO.address.city} (${STORE_INFO.address.state})`,
    text: `Nossa sede fica em ${STORE_INFO.address.city}, no bairro ${STORE_INFO.address.district}. Daqui sai pedido para todo o Brasil.`,
  },
  {
    icon: PackageCheck,
    title: 'Produção própria',
    text: 'Cada IcedCar é moldado, pintado e personalizado por aqui, peça por peça.',
  },
  {
    icon: Truck,
    title: 'Frete grátis para todo o Brasil',
    text: 'Você compra, a gente embala e envia, sem custo de frete.',
  },
]

export function WhoWeAre() {
  return (
    <section id="quem-somos" className="scroll-mt-20 bg-cream px-5 py-14">
      <div className="mx-auto max-w-5xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-cta">Quem somos</p>
        <h2 className="mt-3 text-balance text-2xl font-bold leading-tight text-ink md:text-3xl">
          Fazendo carro virar resenha desde {STORE_INFO.openedAt.slice(-4)}
        </h2>

        <div className="mt-8 flex flex-col gap-8 md:items-center md:gap-12">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-neutral-200 md:flex-1">
            <Image
              src={teamPhoto.url}
              alt="Equipe IcedCar ao lado de coolers personalizados em formato de carro na oficina"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col gap-4 md:flex-1">
            <p className="leading-relaxed text-neutral-700">
              A <strong className="text-ink">IcedCar</strong> é a {STORE_INFO.legalName}, inscrita no CNPJ{' '}
              {STORE_INFO.cnpj}, com abertura em {STORE_INFO.openedAt} e sede em {STORE_INFO.address.city}{' '}
              ({STORE_INFO.address.state}). Nossa ideia é transformar a paixão por carros em algo que a gente
              possa levar para o churrasco, para a praia e para o encontro com os amigos.
            </p>
            <p className="leading-relaxed text-neutral-700">
              Desde {STORE_INFO.openedAt.slice(-4)} no mercado, seguimos fazendo cada peça do nosso jeito: a carroceria é moldada no formato
              da parte do carro que você escolher, recebe a pintura, os detalhes e a personalização — inclusive o nome
              na placa — e passa por conferência antes de sair para envio.
            </p>
            <p className="leading-relaxed text-neutral-700">
              Somos uma equipe enxuta e o atendimento é direto com a gente, do primeiro contato até o código de
              rastreio. Se algo der errado, a gente resolve — por isso mantemos nossas{' '}
              <a href="/politicas/reembolso" className="font-semibold text-cta underline underline-offset-4">
                regras de troca e reembolso
              </a>{' '}
              escritas e abertas.
            </p>
          </div>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {facts.map((f) => (
            <li key={f.title} className="flex gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
              <f.icon className="mt-0.5 size-6 shrink-0 text-cta" aria-hidden="true" />
              <div>
                <h3 className="font-bold text-ink">{f.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-neutral-600">{f.text}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-8 rounded-2xl bg-ink p-6 text-white">
          <h3 className="font-bold">Onde estamos</h3>
          <address className="mt-2 text-sm not-italic leading-relaxed text-white/80">
            <p>{STORE_ADDRESS_LINE}</p>
            <p className="mt-2">
              {STORE_INFO.legalName} · CNPJ {STORE_INFO.cnpj}
            </p>
            <p className="mt-2">Atendimento: {STORE_INFO.hours}</p>
          </address>
          <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-ink hover:bg-neutral-100"
            >
              <MapPin className="size-4" aria-hidden="true" />
              Ver no mapa
            </a>
            <a
              href={`mailto:${STORE_INFO.email}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2.5 hover:bg-white/10"
            >
              Falar com a gente
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
