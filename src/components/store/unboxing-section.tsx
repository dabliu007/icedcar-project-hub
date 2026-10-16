import { cn } from '@/lib/utils'
import amarok from '@/assets/amarok.webp.asset.json'
import bmwX1 from '@/assets/bmw-x1.webp.asset.json'
import fusca from '@/assets/fusca.webp.asset.json'
import hiluxSrx from '@/assets/hilux-srx.webp.asset.json'
import porsche911 from '@/assets/porsche-911.webp.asset.json'
import ram2500 from '@/assets/ram-2500.webp.asset.json'
import ram3500 from '@/assets/ram-3500.webp.asset.json'
import ram3500Unboxing from '@/assets/ram-3500-unboxing.webp.asset.json'
import ramMiniatura from '@/assets/ram-miniatura.webp.asset.json'

const photos = [
  { src: hiluxSrx.url, alt: 'Cliente abrindo a caixa do IcedCar com a réplica da Toyota Hilux SRX', caption: 'Hilux SRX' },
  { src: ram2500.url, alt: 'Réplica da RAM 2500 na bancada da oficina ao lado do IcedCar desembalado', caption: 'RAM 2500' },
  { src: ram3500.url, alt: 'Miniatura da RAM 3500 ao lado do IcedCar recém-desembalado', caption: 'RAM 3500' },
  { src: ram3500Unboxing.url, alt: 'Unboxing da réplica da RAM 3500 em miniatura com o IcedCar', caption: 'RAM 3500' },
  { src: ramMiniatura.url, alt: 'Miniatura da RAM sendo retirada da caixa junto com o IcedCar', caption: 'RAM' },
  { src: amarok.url, alt: 'Cliente abrindo a caixa de papelão com o IcedCar da Amarok', caption: 'Amarok' },
  { src: bmwX1.url, alt: 'Cliente desembalando o IcedCar com a BMW X1 azul em casa', caption: 'BMW X1' },
  { src: porsche911.url, alt: 'Miniatura do Porsche 911 desembalada no pátio ao lado do IcedCar', caption: 'Porsche 911' },
  { src: fusca.url, alt: 'Cliente desembalando o IcedCar com o Fusca azul na oficina rural', caption: 'Fusca' },
]

export function UnboxingSection() {
  return (
    <section className="mx-auto w-full max-w-5xl scroll-mt-20 px-5 py-10 md:py-14">
      <h2 className="text-center text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
        Como você vai receber
      </h2>
      <p className="mt-2 text-center text-sm text-neutral-500">Unboxing de clientes recentes.</p>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((p, i) => {
          const last = i === photos.length - 1 && photos.length % 2 === 1
          return (
            <li
              key={p.src}
              className={cn(
                'overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50',
                last && 'col-span-2 sm:col-span-1',
              )}
            >
              <img
                src={p.src}
                alt={p.alt}
                loading="lazy"
                decoding="async"
                width={540}
                height={540}
                className={cn('w-full object-cover', last ? 'aspect-[2/1] sm:aspect-square' : 'aspect-square')}
              />
              <p className="px-3 py-2 text-xs font-medium text-neutral-500">{p.caption}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
