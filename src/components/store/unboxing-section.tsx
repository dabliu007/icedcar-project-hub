import { cn } from '@/lib/utils'
import { UNBOXING_PHOTOS } from '@/lib/unboxing-photos'

export function UnboxingSection() {
  return (
    <section id="unboxing" className="mx-auto w-full max-w-5xl scroll-mt-20 px-5 py-10 md:py-14">
      <h2 className="text-center text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
        Como você vai receber
      </h2>
      <p className="mt-2 text-center text-sm text-neutral-500">Unboxing de clientes recentes.</p>
      <ul className="-mx-5 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
        {UNBOXING_PHOTOS.map((p, i) => {
          const last = i === UNBOXING_PHOTOS.length - 1 && UNBOXING_PHOTOS.length % 2 === 1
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
                className={cn('w-full object-cover', 'aspect-square')}
              />
              <p className="px-3 py-2 text-xs font-medium text-neutral-500">{p.caption}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
