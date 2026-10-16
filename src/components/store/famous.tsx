import Image from '@/lib/shims/image'
import { BadgeCheck } from 'lucide-react'
import anaCastela from '@/assets/famosos-ana-castela.webp.asset.json'
import icaroGilmar from '@/assets/famosos-icaro-gilmar.webp.asset.json'
import luanPereira from '@/assets/famosos-luan-pereira.webp.asset.json'

const famous = [
  {
    name: 'Ana Castela',
    image: anaCastela.url,
    alt: 'Ana Castela ao lado de um cooler IcedCar personalizado em formato de caminhonete',
  },
  {
    name: 'Ícaro e Gilmar',
    image: icaroGilmar.url,
    alt: 'Ícaro e Gilmar em casa com um cooler IcedCar personalizado em formato de caminhonete',
  },
  {
    name: 'Luan Pereira',
    image: luanPereira.url,
    alt: 'Luan Pereira com um cooler IcedCar personalizado em formato de caminhonete',
  },
]

export function Famous() {
  return (
    <section id="famosos" className="scroll-mt-20 border-b border-black/5 bg-white py-8 md:py-12">
      <div className="mx-auto max-w-5xl px-5">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-cta">Eles já têm o seu</p>
          <h2 className="mt-2 text-balance text-2xl font-bold text-ink md:text-3xl">
            Famosos que já compraram
          </h2>
        </div>

        <ul className="relative -mx-5 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
          {famous.map((f) => (
            <li
              key={f.name}
              className="w-[70%] shrink-0 snap-start overflow-hidden rounded-xl border border-neutral-200 bg-white sm:w-auto"
            >
              <div className="relative aspect-[4/5] w-full bg-neutral-100">
                <Image
                  src={f.image}
                  alt={f.alt}
                  fill
                  sizes="(min-width: 640px) 33vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-3">
                <h3 className="truncate text-sm font-bold text-ink">{f.name}</h3>
                <span className="flex shrink-0 items-center gap-1 text-[10px] font-semibold text-success">
                  <BadgeCheck className="size-3" aria-hidden="true" />
                  Compra verificada
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
