'use client'

import { useEffect, useState } from 'react'
import useSWR from 'swr'
import QRCode from 'qrcode'
import { Check, Clock, Copy, Loader2, ShieldCheck, Smartphone, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatBRL } from '@/components/store/cart-context'
import { formatClock, useCountdown } from './countdown'
import { storeWhatsappLink } from '@/lib/store-contact'
import { Button } from '@/components/ui/button'
import type { PixPart } from '@/lib/pix-split'
import { PAYMENT_BENEFICIARY, PAYMENT_BENEFICIARY_ROLE } from '@/lib/payment-beneficiary'
import { BANK_PAYMENT_RESTRICTION_NOTICE } from '@/lib/payment-restrictions'

export type PixCharge = {
  transactionId: string
  orderRef: string
  amount: number
  pixCode: string
  qrCodeBase64?: string
  parts?: PixPart[]
}

type PixStatus = { status: string; paid: boolean; parts?: { transactionId: string; amount: number; paid: boolean }[] }

const PIX_MINUTES = 15
const terminalPixStatuses = new Set(['not_found', 'declined', 'failed', 'expired', 'refunded', 'chargeback'])

const PIX_STEPS = [
  { icon: Copy, text: 'Toque em "Copiar código Pix".' },
  { icon: Smartphone, text: 'Abra o app do seu banco e vá em Pix → "Pix Copia e Cola".' },
  { icon: Check, text: 'Cole o código, confira o valor e confirme.' },
  { icon: Zap, text: 'Pronto! Seu pedido é confirmado aqui automaticamente.' },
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
  const [checking, setChecking] = useState(false)
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null)

  const { data, mutate } = useSWR(`/api/pix/${charge.transactionId}`, fetcher, {
    // "not_found" não muda nunca: parar de perguntar em vez de rodar para sempre.
    refreshInterval: (latest) => (latest?.paid || terminalPixStatuses.has(latest?.status ?? '') ? 0 : 4000),
    revalidateOnFocus: true,
  })

  const parts = charge.parts?.map(part => ({ ...part, paid: data?.parts?.find(p => p.transactionId === part.transactionId)?.paid ?? part.paid })) ?? []
  const split = parts.length > 1
  const activePart = parts.find(p => p.transactionId === selectedPartId && !p.paid) ?? parts.find(p => !p.paid) ?? parts[0]
  const activeCode = activePart?.pixCode ?? charge.pixCode
  const activeIndex = parts.findIndex(p => p.transactionId === activePart?.transactionId)
  const paidCount = parts.filter(p => p.paid).length

  useEffect(() => {
    let cancelled = false
    setQrDataUrl(null)
    setCopied(false)
    if (!split && charge.qrCodeBase64?.startsWith('data:image/png;base64,')) { setQrDataUrl(charge.qrCodeBase64); return }
    QRCode.toDataURL(activeCode, { margin: 1, width: 440 }).then(url => { if (!cancelled) setQrDataUrl(url) }).catch(() => { if (!cancelled) setQrDataUrl(null) })
    return () => { cancelled = true }
  }, [activeCode, charge.qrCodeBase64, split])

  useEffect(() => {
    if (data?.paid) onPaid()
  }, [data?.paid, onPaid])

  const copy = async () => {
    void fetch('/api/pix-copied', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ transactionId: charge.transactionId }), keepalive: true }).catch(() => {})
    try {
      await navigator.clipboard.writeText(activeCode)
    } catch {
      const el = document.getElementById('pix-code') as HTMLTextAreaElement | null
      el?.select()
      document.execCommand?.('copy')
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 4000)
  }

  const checkNow = async () => {
    setChecking(true)
    await mutate()
    setTimeout(() => setChecking(false), 1500)
  }

  const left = useCountdown(`icecar-pix-${charge.transactionId}`, PIX_MINUTES)
  const total = PIX_MINUTES * 60_000
  const elapsedMs = left === null ? 0 : total - left
  const helpLink = elapsedMs > 3 * 60_000 ? storeWhatsappLink(`Olá! Gerei o Pix do pedido #${charge.orderRef} (${formatBRL(charge.amount)}) e preciso de ajuda para pagar.`) : null

  const copyButton = (
    <Button
      type="button"
      onClick={copy}
      disabled={split && paidCount === parts.length}
      className={cn(
        'flex h-14 w-full items-center justify-center gap-2 rounded-xl text-base font-extrabold uppercase tracking-wide shadow-md transition-colors',
        copied ? 'bg-checkout-dark text-checkout-dark-foreground' : 'bg-primary text-primary-foreground hover:bg-checkout-accent-hover',
      )}
    >
      {copied ? <Check className="size-5" aria-hidden="true" /> : <Copy className="size-5" aria-hidden="true" />}
      {copied ? 'Copiado! Agora cole no banco' : 'Copiar código Pix'}
    </Button>
  )

  if (data?.status === 'not_found') {
    return (
      <p role="status" className="rounded-xl border border-border bg-card px-4 py-6 text-center text-sm text-foreground">
        Não encontramos este pagamento no banco. Volte ao carrinho e tente comprar de novo.
      </p>
    )
  }
  if (terminalPixStatuses.has(data?.status ?? '')) {
    return <p role="status" className="rounded-lg border border-border bg-card px-4 py-6 text-center text-sm text-foreground">
      {data?.status === 'expired' ? 'Este Pix expirou. Volte ao carrinho para gerar um novo pagamento.' :
        data?.status === 'refunded' || data?.status === 'chargeback' ? 'Este pagamento foi estornado ou contestado. Entre em contato com o suporte.' :
        'Este pagamento não foi aprovado. Volte ao carrinho para tentar novamente.'}
    </p>
  }

  return (
    <section aria-labelledby="pix-title" className="flex flex-col gap-4 pb-24 sm:pb-0">
      {/* Cabeçalho: pedido reservado + valor */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex items-center gap-3 bg-checkout-dark px-4 py-3 text-checkout-dark-foreground">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold">Pedido #{charge.orderRef} reservado!</p>
            <p className="text-xs opacity-80">Falta só o pagamento para iniciarmos a produção.</p>
          </div>
        </div>
        <div className="px-4 py-5 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{split ? 'Total do pedido' : 'Valor a pagar'}</p>
          <h1 id="pix-title" className="mt-1 text-4xl font-extrabold tabular-nums text-foreground">{formatBRL(charge.amount)}</h1>
          <p className="mt-1 text-xs text-muted-foreground">{split ? `${parts.length} Pix · sem acréscimo` : 'Pix · aprovação na hora'}</p>

          {left !== null && (
            <div className="mt-4">
              <p className="flex items-center justify-center gap-1.5 text-sm font-semibold text-foreground">
                <Clock className="size-4 text-primary" aria-hidden="true" />
                {left > 0 ? <>Preço da Liquida Natal garantido por <span className="tabular-nums text-primary">{formatClock(left)}</span></> : 'Pague agora para garantir seu pedido'}
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary transition-[width] duration-1000" style={{ width: `${Math.max(0, (left / total) * 100)}%` }} />
              </div>
            </div>
          )}
        </div>
      </div>

      {split && (
        <div className="flex flex-col gap-3">
          <p className="text-sm leading-relaxed text-foreground">
            A plataforma limita cada cobrança Pix a R$ 200,00. Por isso, seu pagamento foi dividido em {parts.length} partes, sem alterar o total. Seu pedido será confirmado após o pagamento de todas as partes.
          </p>
          <div className="grid grid-cols-3 gap-2" aria-label="Partes do pagamento">
            {parts.map((part, index) => (
              <Button key={part.transactionId} type="button" variant={part.transactionId === activePart?.transactionId ? 'default' : 'outline'}
                disabled={part.paid} onClick={() => setSelectedPartId(part.transactionId)} aria-pressed={part.transactionId === activePart?.transactionId}
                className="h-auto min-w-0 flex-col gap-1 px-2 py-3 text-xs">
                <span className="inline-flex items-center gap-1">{part.paid && <Check className="size-3" aria-hidden="true" />}Pix {index + 1}{part.paid ? ' pago' : ''}</span>
                <span className="tabular-nums">{formatBRL(part.amount)}</span>
              </Button>
            ))}
          </div>
          <p role="status" className="text-sm font-semibold text-foreground">{paidCount} de {parts.length} pagamentos confirmados</p>
        </div>
      )}

      {/* Restrição de banco no pagamento */}
      <p className="rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm font-semibold text-destructive">
        {BANK_PAYMENT_RESTRICTION_NOTICE}
      </p>

      {/* Ação principal */}
      <div className="flex flex-col gap-3 rounded-2xl border-2 border-primary bg-card p-4 shadow-sm">
        {split && <h2 className="text-center text-lg font-extrabold text-foreground">Pix {activeIndex + 1} de {parts.length} · {formatBRL(activePart?.amount ?? 0)}</h2>}
        <div className="flex flex-col items-center gap-2">
          <div className="flex size-52 items-center justify-center rounded-lg border border-border bg-background p-2">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrDataUrl} alt="QR Code Pix para pagamento" className="size-full" />
            ) : (
              <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden="true" />
            )}
          </div>
          <p className="text-xs text-muted-foreground">Escaneie com a câmera do app do banco</p>
        </div>
        <label htmlFor="pix-code" className="text-sm font-bold text-foreground">Pix Copia e Cola</label>
        <textarea
          id="pix-code"
          readOnly
          rows={3}
          value={activeCode}
          onFocus={(e) => e.target.select()}
          className="w-full resize-none break-all rounded-lg border border-border bg-muted px-3 py-2 font-mono text-xs leading-relaxed text-muted-foreground"
        />
        {copyButton}

      </div>

      {/* Status ao vivo */}
      <div role="status" className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm">
        <span className="flex items-center gap-2.5 text-sm text-foreground">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex size-2.5 rounded-full bg-primary" />
          </span>
          {split ? paidCount === parts.length ? 'Confirmando seu pedido…' : `Aguardando Pix ${activeIndex + 1} de ${parts.length}…` : 'Aguardando pagamento…'}
        </span>
        <Button variant="outline" size="sm" type="button" onClick={checkNow} disabled={checking} className="shrink-0">
          {checking ? 'Verificando…' : 'Já paguei'}
        </Button>
      </div>

      {/* Como pagar */}
      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
        <h2 className="text-sm font-bold text-foreground">Como pagar em 30 segundos</h2>
        <ol className="mt-3 flex flex-col gap-3">
          {PIX_STEPS.map(({ icon: Icon, text }, index) => (
            <li key={text} className="flex items-start gap-3">
              <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-checkout-dark text-xs font-bold text-checkout-dark-foreground">
                {index + 1}
              </span>
              <p className="flex-1 pt-1 text-sm leading-snug text-foreground">{text}</p>
              <Icon className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </li>
          ))}
        </ol>
      </div>

      {/* Segurança */}
      <div className="flex gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
        <ShieldCheck className="size-6 shrink-0 text-primary" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-foreground">Pagamento protegido · {PAYMENT_BENEFICIARY}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {PAYMENT_BENEFICIARY} é a {PAYMENT_BENEFICIARY_ROLE} e a beneficiária do Pix: seu pagamento fica retido até a entrega do produto.
          </p>
        </div>
      </div>

      {helpLink && (
        <a href={helpLink} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center rounded-xl border border-border bg-card text-sm font-semibold text-foreground">
          Precisa de ajuda para pagar? Fale no WhatsApp
        </a>
      )}

      {/* Botão fixo no celular */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card p-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] sm:hidden">
        {copyButton}
      </div>
    </section>
  )
}
