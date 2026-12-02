import hilux from '@/assets/recent-purchases/01-hilux.webp.asset.json'
import sw4 from '@/assets/recent-purchases/02-hilux-sw4.webp.asset.json'
import ram1500 from '@/assets/recent-purchases/03-ram-1500.webp.asset.json'
import ram2500 from '@/assets/recent-purchases/04-ram-2500.webp.asset.json'
import ram3500 from '@/assets/recent-purchases/05-ram-3500.webp.asset.json'
import s10 from '@/assets/recent-purchases/06-s10.webp.asset.json'
import ranger from '@/assets/recent-purchases/07-ranger.webp.asset.json'
import f250 from '@/assets/recent-purchases/08-f250.webp.asset.json'
import f1000 from '@/assets/recent-purchases/09-f1000.webp.asset.json'
import f150 from '@/assets/recent-purchases/10-f150.webp.asset.json'
import { ScrollRail } from './scroll-rail'

const purchases = [
  { model: 'Toyota Hilux', image: hilux },
  { model: 'Toyota Hilux SW4', image: sw4 },
  { model: 'RAM 1500', image: ram1500 },
  { model: 'RAM 2500', image: ram2500 },
  { model: 'RAM 3500', image: ram3500 },
  { model: 'Chevrolet S10', image: s10 },
  { model: 'Ford Ranger', image: ranger },
  { model: 'Ford F-250', image: f250 },
  { model: 'Ford F-1000', image: f1000 },
  { model: 'Ford F-150', image: f150 },
]

export function RecentPurchases() {
  return (
    <section aria-labelledby="compras-recentes-title" className="py-10 md:py-14">
      <div className="mx-auto max-w-7xl">
        <h2 id="compras-recentes-title" className="mb-7 px-5 text-center text-2xl font-bold text-foreground md:mb-8 md:text-3xl">
          Compras Recentes
        </h2>
        <ScrollRail label="Fotos de compras recentes" className="md:grid md:grid-cols-3 md:overflow-visible lg:grid-cols-5">
          {purchases.map(({ model, image }) => (
            <li key={model} className="w-full min-w-0 shrink-0 snap-start md:w-auto">
              <figure className="overflow-hidden rounded-lg border border-border bg-card">
                <img src={image.url} alt={`Cooler personalizado ${model}`} width={720} height={720} loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
                <figcaption className="px-4 py-3 text-center text-sm font-semibold text-card-foreground">
                  {model}
                </figcaption>
              </figure>
            </li>
          ))}
        </ScrollRail>
      </div>
    </section>
  )
}