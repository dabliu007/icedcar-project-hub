import { useState, type FormEvent } from 'react'
import { AlertTriangle, CalendarDays, LoaderCircle, PackageCheck, Search, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { isValidCpf, maskCpf } from '@/lib/checkout'
import { lookupOrder, type OrderLookupResult } from '@/lib/order-lookup'
import { CustomsFeePayment } from '@/components/store/customs-fee-payment'

export function OrderTracking() {
  const [cpf, setCpf] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<OrderLookupResult | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isValidCpf(cpf)) {
      setError('Informe um CPF válido para consultar seu pedido')
      return
    }
    setError(undefined)
    setResult(null)
    setLoading(true)
    try {
      setResult(await lookupOrder(cpf))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível consultar seu pedido.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-w-0">
      <form onSubmit={handleSubmit} noValidate className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <label htmlFor="cpf-rastreio" className="text-xs font-bold uppercase tracking-wide text-foreground">
          Digite o CPF da sua compra
        </label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            id="cpf-rastreio"
            inputMode="numeric"
            autoComplete="off"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={(e) => {
              setCpf(maskCpf(e.target.value))
              setError(undefined)
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'cpf-rastreio-error' : undefined}
            className="h-12 w-full min-w-0 rounded-md border border-input bg-background px-3.5 text-base text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-cta focus:ring-1 focus:ring-cta aria-invalid:border-destructive aria-invalid:ring-destructive"
          />
          <Button type="submit" size="lg" className="h-12 shrink-0 bg-cta text-white hover:bg-cta-hover">
            {loading ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <Search />} Consultar
          </Button>
        </div>
        {error && (
          <p id="cpf-rastreio-error" className="mt-2 text-sm text-destructive">
            {error}
          </p>
        )}
      </form>

      {result && (
        <div className="mt-6 grid gap-4">
          <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-sm font-bold text-amber-800">
              <AlertTriangle className="size-4 shrink-0" /> {result.status}
            </span>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <User className="mt-0.5 size-5 shrink-0 text-cta" />
                <div className="min-w-0">
                  <dt className="text-xs font-medium text-muted-foreground">Nome</dt>
                  <dd className="mt-1 text-base font-semibold break-words">{result.name}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 size-5 shrink-0 text-cta" />
                <div className="min-w-0">
                  <dt className="text-xs font-medium text-muted-foreground">Data de nascimento</dt>
                  <dd className="mt-1 text-base font-semibold">{result.birthDate}</dd>
                </div>
              </div>
            </dl>
          </div>
          <div className="rounded-xl border border-car-red/30 bg-car-red/5 p-5 sm:p-6">
            <p className="flex items-center gap-2 text-sm font-bold text-car-red">
              <PackageCheck className="size-5 shrink-0" /> Por que meu pedido está parado?
            </p>
            <p className="mt-3 text-sm leading-relaxed text-neutral-700">
              Seu produto é importado e fica armazenado no galpão do Porto de Navegantes (SC). Durante o envio, a
              encomenda ficou retida na alfândega de Curitiba (PR), por onde o produto é despachado. Por esse motivo,
              é necessário o pagamento da taxa alfandegária para a liberação e a continuidade da entrega.
            </p>
          </div>
          <CustomsFeePayment cpf={cpf} name={result.name} />
        </div>
      )}
    </div>
  )
}
