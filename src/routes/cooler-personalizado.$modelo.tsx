import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import Image from '@/lib/shims/image'
import { Check } from 'lucide-react'
import { CAR_PAGES, getCarPage } from '@/lib/car-pages'
import { SiteFooter } from '@/components/store/site-footer'

const SITE = 'https://icecar.com.br'
const image = `${SITE}/media/icedcar-main.webp`

export const Route = createFileRoute('/cooler-personalizado/$modelo')({
  loader: ({ params }) => {
    const car = getCarPage(params.modelo)
    if (!car) throw notFound()
    return { car }
  },
  head: ({ loaderData }) => {
    const car = loaderData?.car
    if (!car) return { meta: [{ title: 'Modelo não encontrado | IcedCar' }] }
    const url = `${SITE}/cooler-personalizado/${car.slug}`
    const title = `Cooler Personalizado ${car.brand} ${car.name} com seu Nome na Placa | IcedCar`
    const description = `Cooler térmico personalizado com a sua ${car.brand} ${car.name} e o seu nome na placa. Presente perfeito para quem ama a ${car.name}. Frete grátis para todo o Brasil.`
    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:type', content: 'product' },
        { property: 'og:url', content: url },
        { property: 'og:image', content: image },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: image },
      ],
      links: [{ rel: 'canonical', href: url }],
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'IcedCar', item: `${SITE}/` },
              { '@type': 'ListItem', position: 2, name: `Cooler personalizado ${car.name}`, item: url },
            ],
          }),
        },
      ],
    }
  },
  component: CarPageView,
})

function CarPageView() {
  const { car } = Route.useLoaderData()
  const others = CAR_PAGES.filter((c) => c.slug !== car.slug)
  const label = car.kind === 'caminhonete' ? 'sua caminhonete' : 'seu carro'

  return (
    <>
      <header className="border-b border-neutral-100 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <Link to="/" aria-label="IcedCar - Início">
            <Image src="/brand/icedcar-logo.svg" alt="IcedCar" width={124} height={41} priority />
          </Link>
          <a href="/#comprar" className="rounded-full bg-cta px-5 py-2.5 text-sm font-bold text-white">
            Comprar agora
          </a>
        </div>
      </header>

      <main className="bg-white">
        <section className="mx-auto max-w-5xl px-5 py-10 md:grid md:grid-cols-2 md:items-center md:gap-12">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-cta">{car.brand}</p>
            <h1 className="mt-2 text-3xl font-black text-ink md:text-4xl">
              Cooler personalizado {car.brand} {car.name} com seu nome na placa
            </h1>
            <p className="mt-4 text-base leading-relaxed text-neutral-600">{car.intro}</p>
            <ul className="mt-6 flex flex-col gap-2 text-sm text-ink">
              {[
                `Arte com a ${car.name}: escolha a parte frontal ou traseira`,
                'Seu nome ou apelido na placa',
                'Cabe até 60 latas (45 litros) e mantém gelado por até 12 horas',
                'Frete grátis para todo o Brasil',
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-cta" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
            <a
              href="/#comprar"
              className="mt-8 inline-flex h-14 items-center justify-center rounded-full bg-cta px-8 font-bold text-white"
            >
              Quero o cooler da minha {car.name}
            </a>
          </div>
          <div className="mt-8 overflow-hidden rounded-3xl md:mt-0">
            <Image
              src="/media/icedcar-personalizacao.webp"
              alt={`Cooler IcedCar personalizado com ${label} e nome na placa`}
              width={800}
              height={800}
              className="h-auto w-full"
            />
          </div>
        </section>

        <section className="bg-neutral-50 py-10">
          <div className="mx-auto max-w-5xl px-5">
            <h2 className="text-2xl font-bold text-ink">Como personalizar o cooler da sua {car.name}</h2>
            <ol className="mt-5 grid gap-4 md:grid-cols-3">
              {[
                `Na página do produto, escolha a marca ${car.brand}, o modelo ${car.name} e o ano.`,
                'Escolha se quer a parte frontal ou traseira do carro e a cor.',
                'Digite o nome que vai na placa e finalize a compra com Pix.',
              ].map((t, i) => (
                <li key={t} className="rounded-2xl bg-white p-5 text-sm leading-relaxed text-neutral-700">
                  <span className="mb-2 block text-lg font-black text-cta">{i + 1}</span>
                  {t}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <nav aria-label="Outros modelos" className="mx-auto max-w-5xl px-5 py-10">
          <h2 className="text-xl font-bold text-ink">Cooler personalizado para outros modelos</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {others.map((c) => (
              <li key={c.slug}>
                <Link
                  to="/cooler-personalizado/$modelo"
                  params={{ modelo: c.slug }}
                  className="inline-block rounded-full border border-neutral-200 px-4 py-2 text-sm font-medium text-ink hover:bg-neutral-100"
                >
                  {c.brand} {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
      <SiteFooter />
    </>
  )
}
