import { ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

export function SafePurchaseNotice({ className }: { className?: string }) {
  return (
    <div className={cn('flex gap-3 rounded-xl border border-success/25 bg-success/5 p-4', className)}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
        <ShieldCheck className="size-5" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-ink">Compra 100% segura</p>
        <p className="text-pretty text-[13px] leading-relaxed text-neutral-600">
          Seu dinheiro fica protegido: o valor só é repassado ao lojista depois que você recebe o pedido e confirma
          que está tudo certo.
        </p>
      </div>
    </div>
  )
}
