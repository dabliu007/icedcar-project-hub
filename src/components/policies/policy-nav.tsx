import Link from '@/lib/shims/link'
import { cn } from '@/lib/utils'
import { policies } from '@/lib/policies'

export function PolicyNav({ activeSlug }: { activeSlug: string }) {
  return (
    <nav aria-label="Políticas da loja" className="border-b border-neutral-200 bg-white">
      <ul className="mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none]">
        {policies.map((p) => {
          const active = p.slug === activeSlug
          return (
            <li key={p.slug} className="shrink-0">
              <Link
                href={`/politicas/${p.slug}`}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex h-9 items-center rounded-full border px-4 text-sm font-semibold transition-colors',
                  active
                    ? 'border-ink bg-ink text-white'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400',
                )}
              >
                {p.shortTitle}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
