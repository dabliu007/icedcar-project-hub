'use client'

import { useState, type FormEvent } from 'react'
import { Loader2, Lock, PackageCheck, Truck } from 'lucide-react'
import { Field } from '@/components/checkout/field'
import { maskPhone } from '@/lib/checkout'
import { CUSTOMS_FEE } from '@/lib/order-lookup'
import { formatBRL } from '@/components/store/cart-context'
import { PixPayment, type PixCharge } from '@/components/checkout/pix-payment'

export function CustomsFeePayment({ cpf, name }: { cpf: string; name: string }) {
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [loading, setLoading] = useState(false)
  const [charge, setCharge] = useState<PixCharge | null>(null)
  const [paid, setPaid] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Informe um e-mail válido')
      return
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Informe um telefone válido')
      return
    }
    setError(undefined)
    setLoading(true)
    try {
      const response = await fetch('/api/taxa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cpf, name, email, phone }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error ?? 'Não foi possível gerar o Pix.')
      setCharge(data as PixCharge)
      window.scrollTo({ top: 0 })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível gerar o Pix.')
    } finally {
      setLoading(false)
    }
  }

  if (paid) {
    return (
      <div role="status" className="rounded-xl border border-success/30 bg-success/5 p-6 text-center">
        <PackageCheck className="mx-auto size-10 text-success" aria-hidden="true" />
        <h2 className="mt-4 text-xl font-bold">Pagamento confirmado!</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          Sua taxa foi paga e a encomenda foi liberada na alfândega. O pedido será despachado para seguir viagem e ser
          entregue no seu endereço.
        </p>
      </div>
    )
  }

  if (charge) {
    return <PixPayment charge={charge} onPaid={() => setPaid(true)} />
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Taxa de liberação alfandegária</p>
          <p className="mt-2 text-3xl font-bold">{formatBRL(CUSTOMS_FEE)}</p>
        </div>
        <Truck className="size-6 shrink-0 text-cta" aria-hidden="true" />
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Pague a taxa via Pix para liberar sua encomenda na alfândega e ela seguir viagem até você.
      </p>
      <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
        <Field
          id="taxa-email"
          label="E-mail"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="voce@email.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            setError(undefined)
          }}
        />
        <Field
          id="taxa-phone"
          label="Telefone (WhatsApp)"
          inputMode="tel"
          autoComplete="tel"
          placeholder="(00) 00000-0000"
          value={phone}
          onChange={(e) => {
            setPhone(maskPhone(e.target.value))
            setError(undefined)
          }}
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-lg bg-cta text-sm font-bold uppercase text-white transition-colors hover:bg-cta-hover disabled:opacity-70"
        >
          {loading ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Lock className="size-4" aria-hidden="true" />}
          {loading ? 'Gerando Pix...' : 'Pagar tarifa de liberação'}
        </button>
      </form>
    </div>
  )
}
