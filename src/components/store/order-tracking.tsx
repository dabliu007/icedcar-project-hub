import { useState, type FormEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { LoaderCircle, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { isValidCpf, maskCpf } from '@/lib/checkout'
import { setTrackingSession } from '@/lib/tracking-session'

const CUSTOMS_STATUS = 'Aguardando Pagamento Alfandegário'
const inputClass =
  'h-12 w-full min-w-0 rounded-md border border-input bg-background px-3.5 text-base text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-cta focus:ring-1 focus:ring-cta aria-invalid:border-destructive aria-invalid:ring-destructive'

export function OrderTracking() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [cpf, setCpf] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanName = name.trim().replace(/\s+/g, ' ')
    if (cleanName.split(' ').length < 2) {
      setError('Informe seu nome completo')
      return
    }
    if (!isValidCpf(cpf)) {
      setError('Informe um CPF válido para consultar seu pedido')
      return
    }
    setError(undefined)
    setLoading(true)
    setTrackingSession({ name: cleanName, birthDate: '', status: CUSTOMS_STATUS, cpf })
    await navigate({ to: '/taxa-alfandegaria' })
  }

  return (
    <div className="min-w-0">
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:p-6">
        <div>
          <label htmlFor="nome-rastreio" className="text-xs font-bold uppercase tracking-wide text-foreground">Nome completo</label>
          <input id="nome-rastreio" autoComplete="name" placeholder="Seu nome completo" value={name}
            onChange={(e) => { setName(e.target.value); setError(undefined) }} className={`mt-2 ${inputClass}`} />
        </div>
        <div>
          <label htmlFor="cpf-rastreio" className="text-xs font-bold uppercase tracking-wide text-foreground">CPF da compra</label>
          <input id="cpf-rastreio" inputMode="numeric" autoComplete="off" placeholder="000.000.000-00" value={cpf}
            onChange={(e) => { setCpf(maskCpf(e.target.value)); setError(undefined) }}
            aria-invalid={error ? true : undefined} className={`mt-2 ${inputClass}`} />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" size="lg" disabled={loading} className="h-12 bg-cta text-white hover:bg-cta-hover">
          {loading ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <Search />} Consultar
        </Button>
      </form>
    </div>
  )
}
