import { Link } from '@tanstack/react-router'
import { CAR_PAGES } from '@/lib/car-pages'
import { productLabel } from '@/lib/product-content'

const brands = [...new Set(CAR_PAGES.map((c) => c.brand))]

/**
 * Texto de apoio da home: explica o produto com as palavras que as pessoas buscam
 * (cooler em formato de carro, cooler carro, cooler personalizado) e liga cada página de modelo.
 */
export function SeoGuide() {
  return (
    <section id="cooler-em-formato-de-carro" aria-labelledby="seo-guide-title" className="scroll-mt-20 bg-white px-5 py-12 md:py-16">
      <div className="mx-auto max-w-5xl">
        <h2 id="seo-guide-title" className="text-balance text-2xl font-bold text-ink md:text-3xl">
          Cooler em formato de carro, personalizado com o seu modelo
        </h2>
        <div className="mt-5 grid gap-6 text-sm leading-relaxed text-neutral-700 md:grid-cols-3">
          <div>
            <h3 className="mb-1.5 text-base font-bold text-ink">O que é o cooler carro IcedCar</h3>
            <p>
              É um cooler térmico em formato de carro, feito com a frente ou a traseira do seu veículo, na cor que você escolher e com o seu
              nome na placa. São 45 litros, cabem até 60 latas e as bebidas ficam geladas por até 12 horas.
            </p>
          </div>
          <div>
            <h3 className="mb-1.5 text-base font-bold text-ink">Cooler personalizado para presente</h3>
            <p>
              Para quem ama carros, um cooler personalizado com a picape, o SUV ou o sedã da pessoa é um presente que ninguém esquece:
              aniversário, Dia dos Pais, Natal, churrasco e encontros automotivos.
            </p>
          </div>
          <div>
            <h3 className="mb-1.5 text-base font-bold text-ink">Qualquer carro, entrega em todo o Brasil</h3>
            <p>
              Temos cooler caminhonete, cooler SUV e cooler de carro de passeio. Se o seu modelo não estiver na lista, produzimos sob medida.
              Frete grátis para todo o Brasil, garantia de 2 anos e 7 dias para troca.
            </p>
          </div>
        </div>

        <h3 className="mt-10 text-base font-bold text-ink">Coolers personalizados por modelo</h3>
        <div className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2 md:grid-cols-4">
          {brands.map((brand) => (
            <div key={brand}>
              <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">{brand}</p>
              <ul className="mt-1.5 space-y-1">
                {CAR_PAGES.filter((c) => c.brand === brand).map((car) => (
                  <li key={car.slug}>
                    <Link to="/cooler-personalizado/$modelo" params={{ modelo: car.slug }} className="text-sm text-ink underline-offset-2 hover:text-cta hover:underline">
                      Cooler {productLabel(car)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
