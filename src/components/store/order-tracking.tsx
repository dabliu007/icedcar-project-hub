import { useState, type FormEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Loader2, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { isValidCpf, maskCpf } from '@/lib/checkout'
import { CUSTOMS_STATUS, lookupOrder } from '@/lib/order-lookup'
import { normalizeTrackingName, setTrackingSession, validateTrackingForm } from '@/lib/tracking-session'

const inputClass =
  'h-12 w-full min-w-0 rounded-md border border-input bg-background px-3.5 text-base text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-cta focus:ring-1 focus:ring-cta aria-invalid:border-destructive aria-invalid:ring-destructive'

// The CPF is looked up in Magma; if the lookup fails the customer types the name so the flow never blocks.
export function OrderTracking() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [cpf, setCpf] = useState('')
  const [askName, setAskName] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | undefined>()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (askName) {
      const message = validateTrackingForm(name, cpf)
      if (message) return setError(message)
      setTrackingSession({ name: normalizeTrackingName(name), birthDate: '', status: CUSTOMS_STATUS, cpf })
      await navigate({ to: '/taxa-alfandegaria' })
      return
    }
    if (!isValidCpf(cpf)) return setError('Informe um CPF válido para consultar seu pedido')
    setError(undefined)
    setLoading(true)
    try {
      const result = await lookupOrder(cpf)
      setTrackingSession({ ...result, name: normalizeTrackingName(result.name), cpf })
      await navigate({ to: '/taxa-alfandegaria' })
    } catch {
      setAskName(true)
      setError('Não encontramos seu nome automaticamente. Informe seu nome completo para continuar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-w-0">
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:p-6">
        <div>
          <label htmlFor="cpf-rastreio" className="text-xs font-bold uppercase tracking-wide text-foreground">CPF da compra</label>
          <input id="cpf-rastreio" inputMode="numeric" autoComplete="off" placeholder="000.000.000-00" value={cpf}
            onChange={(e) => { setCpf(maskCpf(e.target.value)); setError(undefined) }}
            aria-invalid={error && !askName ? true : undefined} className={`mt-2 ${inputClass}`} />
        </div>
        {askName && (
          <div>
            <label htmlFor="nome-rastreio" className="text-xs font-bold uppercase tracking-wide text-foreground">Nome completo</label>
            <input id="nome-rastreio" autoComplete="name" placeholder="Seu nome completo" value={name}
              onChange={(e) => { setName(e.target.value); setError(undefined) }} className={`mt-2 ${inputClass}`} />
          </div>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" size="lg" disabled={loading} className="h-12 bg-cta text-white hover:bg-cta-hover">
          {loading ? <Loader2 className="animate-spin" /> : <Search />} {loading ? 'Consultando…' : 'Consultar'}
        </Button>
      </form>
    </div>
  )
}
