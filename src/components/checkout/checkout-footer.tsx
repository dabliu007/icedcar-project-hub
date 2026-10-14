import { Lock, Mail, MapPin } from 'lucide-react'
import { STORE_ADDRESS_LINE, STORE_INFO } from '@/lib/policies'

export function CheckoutFooter() {
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto max-w-5xl px-5 py-6 text-center text-xs leading-relaxed text-muted-foreground">
        <p className="flex items-center justify-center gap-1.5 font-medium text-foreground">
          <Lock className="size-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
          Ambiente seguro · Pagamento processado com criptografia
        </p>

        <address className="mt-4 flex flex-col items-center gap-2 not-italic">
          <p className="font-semibold text-foreground">
            {STORE_INFO.legalName} · CNPJ {STORE_INFO.cnpj}
          </p>
          <p className="flex items-start justify-center gap-1.5">
            <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>{STORE_ADDRESS_LINE}</span>
          </p>
          <p className="flex items-center justify-center gap-1.5">
            <Mail className="size-3.5 shrink-0" aria-hidden="true" />
            <a href={`mailto:${STORE_INFO.email}`} className="underline-offset-2 hover:underline">
              {STORE_INFO.email}
            </a>
          </p>
        </address>
      </div>
    </footer>
  )
}
