'use client'

import { useEffect, useState } from 'react'
import useSWR from 'swr'
import QRCode from 'qrcode'
import { Check, Copy, Loader2 } from 'lucide-react'
import { formatBRL } from '@/components/store/cart-context'

export type PixCharge = {
  transactionId: string
  orderRef: string
  amount: number
  pixCode: string
}

type PixStatus = { status: string; paid: boolean }

const PIX_STEPS = [
  'Toque em "Copiar código Pix" acima.',
  'Abra o app do seu banco e entre na área Pix.',
  'Escolha "Pix Copia e Cola" e cole o código. Se preferir, escaneie o QR Code.',
  'Confira o valor e confirme o pagamento.',
  'Pronto! Esta página confirma seu pedido automaticamente em poucos segundos.',
]

// Uma resposta ruim do gateway (corpo inválido, indisponível) não pode quebrar a tela:
// devolve um objeto vazio para a consulta simplesmente não confirmar nada ainda.
const fetcher = async (url: string): Promise<PixStatus> => {
  const response = await fetch(url)
  const body = await response.json().catch(() => null)
  return (body && typeof body === 'object' ? body : {}) as PixStatus
}

export function PixPayment({ charge, onPaid }: { charge: PixCharge; onPaid: () => void }) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const { data } = useSWR(`/api/pix/${charge.transactionId}`, fetcher, {
    // "not_found" não muda nunca: parar de perguntar em vez de rodar para sempre.
    refreshInterval: (latest) => (latest?.paid || latest?.status === 'not_found' ? 0 : 5000),
    revalidateOnFocus: true,
  })

  useEffect(() => {
    QRCode.toDataURL(charge.pixCode, { margin: 1, width: 440 }).then(setQrDataUrl)
  }, [charge.pixCode])

  useEffect(() => {
    if (data?.paid) onPaid()
  }, [data?.paid, onPaid])

  const copy = async () => {
    void fetch('/api/pix-copied', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ transactionId: charge.transactionId }), keepalive: true }).catch(() => {})
    await navigator.clipboard.writeText(charge.pixCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <section aria-labelledby="pix-title" className="flex flex-col gap-5">
      <div>
        <p className="text-xs text-neutral-500">Pedido #{charge.orderRef}</p>
        <h1 id="pix-title" className="text-xl font-semibold text-ink">
          Pague {formatBRL(charge.amount)} com Pix
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-neutral-600">
          Abra o app do seu banco, escolha Pix e escaneie o QR Code ou use o código copia e cola.
        </p>
      </div>

      <div className="flex flex-col items-center gap-4 rounded-lg border border-neutral-200 p-5">
        <div className="flex size-56 items-center justify-center">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qrDataUrl} alt="QR Code Pix para pagamento" className="size-56" />
          ) : (
            <Loader2 className="size-6 animate-spin text-neutral-400" aria-hidden="true" />
          )}
        </div>

        <div className="w-full">
          <label htmlFor="pix-code" className="text-xs font-medium text-neutral-600">
            Pix copia e cola
          </label>
          <input
            id="pix-code"
            readOnly
            value={charge.pixCode}
            onFocus={(e) => e.target.select()}
            className="mt-1 h-11 w-full truncate rounded-lg border border-neutral-300 bg-neutral-50 px-3 font-mono text-xs text-neutral-600"
          />
        </div>

        <button
          type="button"
          onClick={copy}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-cta text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          {copied ? 'Código copiado' : 'Copiar código Pix'}
        </button>

        <div className="w-full rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-center">
          <p className="text-xs text-neutral-500">Pagamento protegido</p>
          <p className="text-sm font-semibold text-ink">PAGCRED BRASIL LTDA</p>
          <p className="mt-1 text-xs leading-relaxed text-neutral-600">
            Seu pagamento fica protegido pela PAGCRED BRASIL LTDA até a entrega do produto, levando segurança para o comprador e o vendedor.
          </p>
        </div>

      </div>

      <div className="rounded-lg bg-neutral-50 p-5">
        <h2 className="text-sm font-semibold text-ink">Como pagar</h2>
        <ol className="mt-4 flex flex-col gap-4">
          {PIX_STEPS.map((text, index) => (
            <li key={text} className="flex gap-3">
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white"
              >
                {index + 1}
              </span>
              <p className="pt-0.5 text-sm leading-relaxed text-neutral-700">{text}</p>
            </li>
          ))}
        </ol>
      </div>

      {data?.status === 'not_found' ? (
        <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-center text-sm text-amber-900">
          Não encontramos este pagamento no banco. Volte ao carrinho e tente comprar de novo.
        </p>
      ) : (
        <p role="status" className="flex items-center justify-center gap-2 text-sm text-neutral-500">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Aguardando confirmação do pagamento
        </p>
      )}
    </section>
  )
}
