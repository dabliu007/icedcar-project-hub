import { cn } from '@/lib/utils'
import { UNBOXING_PHOTOS } from '@/lib/unboxing-photos'

export function UnboxingSection() {
  return (
    <section id="unboxing" className="mx-auto w-full max-w-5xl scroll-mt-20 px-5 py-8 md:py-14">
      <h2 className="text-center text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
        Como você vai receber
      </h2>
      <p className="mt-2 text-center text-sm text-neutral-500">Unboxing de clientes recentes.</p>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 [&>li:nth-child(9)]:hidden sm:[&>li:nth-child(9)]:block">
        {UNBOXING_PHOTOS.map((p) => {
          return (
            <li
              key={p.src}
              className={cn(
                'overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50',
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
