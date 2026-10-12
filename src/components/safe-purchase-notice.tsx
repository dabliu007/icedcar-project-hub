import { ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

export function SafePurchaseNotice({ className }: { className?: string }) {
  return (
    <div className={cn('flex gap-3 rounded-xl border border-success/25 bg-success/5 p-4', className)}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
        <ShieldCheck className="size-5" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-ink">Compra 100% segura — Pagar Me</p>
        <p className="text-pretty text-[13px] leading-relaxed text-neutral-600">
          <span className="font-semibold text-ink">Seu dinheiro protegido:</span> o valor fica retido pela Pagar Me
          (intermediadora) e só é repassado ao lojista depois que você recebe e confirma o recebimento do pedido.
        </p>
        <p className="text-pretty text-[13px] leading-relaxed text-neutral-600">
          Além de utilizarmos a plataforma de pagamentos do Mercado Livre para a sua compra ser 100% segura.
        </p>
      </div>
    </div>
  )
}
