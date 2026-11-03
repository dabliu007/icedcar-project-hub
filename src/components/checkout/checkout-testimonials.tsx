import Image from '@/lib/shims/image'
import { BadgeCheck, Star } from 'lucide-react'
import { reviews } from '@/components/store/reviews'

export function CheckoutTestimonials() {
  const withPhotos = reviews.filter((r) => r.image).slice(0, 4)
  return (
    <section aria-label="Depoimentos" className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <h2 className="text-sm font-bold text-foreground">Quem comprou, aprovou</h2>
      <p className="text-xs text-muted-foreground">Fotos enviadas por clientes IcedCar</p>
      <div className="mt-4 flex flex-col gap-4 md:grid md:grid-cols-2">
        {withPhotos.map((r) => (
          <article key={r.name} className="overflow-hidden rounded-lg border border-border">
            <div className="relative aspect-[4/5] w-full bg-muted">
              <Image src={r.image!} alt={`Foto enviada por ${r.name}`} fill sizes="(min-width: 768px) 280px, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-col gap-1.5 p-3">
              <div className="flex gap-0.5" aria-label="5 de 5 estrelas">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-3.5 fill-checkout-star text-checkout-star" aria-hidden="true" />
                ))}
              </div>
              <p className="text-sm leading-relaxed text-foreground">{'“'}{r.text}{'”'}</p>
              <p className="text-xs font-bold text-foreground">{r.name} · <span className="font-normal text-muted-foreground">{r.car}</span></p>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-success">
                <BadgeCheck className="size-3" aria-hidden="true" /> Compra verificada
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
