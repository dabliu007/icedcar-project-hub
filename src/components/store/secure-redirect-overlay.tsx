import { Loader2, Lock } from 'lucide-react'

export function SecureRedirectOverlay() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-white/95 px-6 backdrop-blur-sm"
    >
      <span className="flex size-14 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-sm">
        <Loader2 className="size-7 animate-spin text-cta" aria-hidden="true" />
      </span>
      <p className="max-w-xs text-center text-sm font-semibold leading-relaxed text-ink">
        Redirecionando para ambiente seguro de pagamento Mercado Livre...
      </p>
      <p className="flex items-center gap-1.5 text-xs text-neutral-500">
        <Lock className="size-3.5 shrink-0" aria-hidden="true" />
        Conexão criptografada
      </p>
    </div>
  )
}
