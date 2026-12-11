'use client'

import { useEffect, useRef } from 'react'
import { ShieldCheck } from 'lucide-react'
import { usePaymentBeneficiary, PAYMENT_BENEFICIARY_ROLE } from '@/lib/payment-beneficiary'

/**
 * Aviso exibido antes de qualquer Pix ser gerado: explica que o pagamento é
 * processado com segurança pela GM SOLUÇÕES DIGITAIS (intermediadora oficial da nossa
 * plataforma de ecommerce), o fluxo de retenção até a
 * entrega, o direito de reembolso integral e as garantias da loja.
 */
export function PixSecurityModal({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  const beneficiary = usePaymentBeneficiary()
  const steps = [
  'Você efetua o pagamento do Cooler Ice Car',
  `A ${beneficiary} recebe o seu pagamento e retém o valor até o produto ser entregue.`,
  'O cliente confirma recebimento do Produto na plataforma',
  `A ${beneficiary} libera o dinheiro para o lojista.`,
]

  const confirmRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    confirmRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onCancel])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pix-security-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-3 bg-checkout-dark px-5 py-4">
          <ShieldCheck className="mt-0.5 size-6 shrink-0 text-checkout-star" aria-hidden="true" />
          <h2 id="pix-security-title" className="text-base font-bold uppercase leading-snug text-checkout-dark-foreground">
            Atenção: SEU PAGAMENTO É PROCESSADO COM SEGURANÇA PELA {beneficiary.toUpperCase()}.
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <ol className="flex flex-col gap-3">
            {steps.map((text, index) => (
              <li key={text} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-6 shrink-0 items-center justify-center rounded-full bg-checkout-dark text-xs font-bold text-checkout-dark-foreground"
                >
                  {index + 1}
                </span>
                <p className="pt-0.5 text-sm leading-relaxed text-foreground">{text}</p>
              </li>
            ))}
          </ol>

          <p className="mt-4 text-sm leading-relaxed text-foreground">
            A {beneficiary} é a {PAYMENT_BENEFICIARY_ROLE} e a beneficiária do seu Pix.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-foreground">
            Caso haja algum problema no decorrer do envio, o cliente tem total autoridade para solicitar o reembolso e
            receber 100% do valor pago de forma imediata.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-foreground">
            A loja conta com garantia incondicional de 30 dias e garantia de 360 dias de produto.
          </p>
        </div>

        <div className="flex flex-col gap-2 border-t border-border p-4">
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            className="h-12 w-full rounded-lg bg-primary text-sm font-bold uppercase text-primary-foreground transition-colors hover:bg-checkout-accent-hover"
          >
            Entendi, ver meu Pix
          </button>
        </div>
      </div>
    </div>
  )
}
