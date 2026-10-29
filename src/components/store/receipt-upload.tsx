import { useState } from 'react'
import { Check, FileUp } from 'lucide-react'

export function ReceiptUpload({ orderRef, name }: { orderRef?: string; name?: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState('')
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setState('sending')
    try {
      const res = await fetch('/api/receipts', { method: 'POST', body: new FormData(e.currentTarget) })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.error || 'Não foi possível enviar.')
      setState('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível enviar.')
      setState('idle')
    }
  }
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <FileUp className="mt-0.5 size-6 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold">Envie seu comprovante</h2>
          <p className="mt-1 text-sm text-muted-foreground">Mande a foto ou o PDF do comprovante do Pix para agilizar a conferência do seu pedido.</p>
          {state === 'done' ? (
            <p className="mt-3 flex items-center gap-2 text-sm font-semibold"><Check className="size-4" />Comprovante recebido! Obrigado.</p>
          ) : (
            <form onSubmit={submit} className="mt-3 space-y-2">
              <input name="order_ref" required defaultValue={orderRef} placeholder="Número do pedido" aria-label="Número do pedido" className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm" />
              <input name="name" defaultValue={name} placeholder="Seu nome" aria-label="Seu nome" className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm" />
              <input name="contact" placeholder="WhatsApp ou e-mail" aria-label="WhatsApp ou e-mail" className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm" />
              <input name="file" type="file" required accept="image/jpeg,image/png,image/webp,application/pdf" aria-label="Arquivo do comprovante" className="w-full text-sm" />
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <button disabled={state === 'sending'} className="h-11 w-full rounded-lg bg-ink text-sm font-semibold text-white disabled:opacity-60">{state === 'sending' ? 'Enviando…' : 'Enviar comprovante'}</button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
