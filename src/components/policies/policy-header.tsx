import Image from '@/lib/shims/image'
import Link from '@/lib/shims/link'
import { ArrowLeft, Lock } from 'lucide-react'

export function PolicyHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg py-2 pr-2 text-sm font-semibold text-ink hover:text-brand"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar à loja
        </Link>
        <Link href="/" aria-label="IcedCar, página inicial">
          <Image src="/brand/icedcar-logo.svg" alt="IcedCar" width={92} height={31} />
        </Link>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
          <Lock className="size-3.5" aria-hidden="true" />
          Seguro
        </span>
      </div>
    </header>
  )
}
