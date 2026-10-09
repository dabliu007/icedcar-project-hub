'use client'

import { useState } from 'react'
import { Loader2, MapPin, Truck, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SHIPPING_OPTIONS, formatCep, formatEta } from '@/lib/shipping'
import { formatBRL, useCart } from './cart-context'

type Status = 'idle' | 'loading' | 'done' | 'error'

export function ShippingCalculator({
  compact = false,
  extraDays: extraDaysOverride,
}: {
  compact?: boolean
  extraDays?: number
}) {
  const { cep, setCep, shipping, setShipping, extraDays: cartExtraDays } = useCart()
  const extraDays = extraDaysOverride ?? cartExtraDays
  const [input, setInput] = useState(cep)
  const [status, setStatus] = useState<Status>(cep ? 'done' : 'idle')
  const [location, setLocation] = useState('')

  async function calculate(e: React.FormEvent) {
    e.preventDefault()
    const digits = input.replace(/\D/g, '')
    if (digits.length !== 8) {
      setStatus('error')
      return
    }
    setStatus('loading')
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`)
      const data = await res.json()
      if (data.erro) {
        setStatus('error')
        return
      }
      setLocation(`${data.localidade} - ${data.uf}`)
    } catch {
      setLocation('')
    }
    setCep(formatCep(digits))
    setStatus('done')
  }

  return (
    <section
      aria-label="Calcular frete"
      className={cn('rounded-xl border border-neutral-200 bg-white', compact ? 'p-4' : 'mt-5 p-4')}
    >
      <div className="flex items-center gap-2">
        <Truck className="size-4 text-neutral-500" aria-hidden="true" />
        <h3 className="text-sm font-semibold text-ink">Calcular frete e prazo</h3>
      </div>

      <form onSubmit={calculate} className="mt-3 flex gap-2">
        <label htmlFor={compact ? 'cep-cart' : 'cep'} className="sr-only">
          CEP
        </label>
        <input
          id={compact ? 'cep-cart' : 'cep'}
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="Digite seu CEP"
          value={input}
          onChange={(e) => {
            setInput(formatCep(e.target.value))
            if (status === 'error') setStatus('idle')
          }}
          aria-invalid={status === 'error'}
          className={cn(
            'h-11 min-w-0 flex-1 rounded-lg border bg-white px-3 text-base font-medium tracking-wider text-ink outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-neutral-400 focus:border-ink',
            status === 'error' ? 'border-red-400' : 'border-neutral-200',
          )}
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="flex h-11 shrink-0 items-center justify-center rounded-lg bg-ink px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {status === 'loading' ? <Loader2 className="size-4 animate-spin" aria-label="Calculando" /> : 'Calcular'}
        </button>
      </form>

      {status === 'error' && (
        <p role="alert" className="mt-2 text-xs font-semibold text-red-600">
          CEP inválido. Confira e tente novamente.
        </p>
      )}

      {!compact && status !== 'done' && (
        <a
          href="https://buscacepinter.correios.com.br/app/endereco/index.php"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-xs text-neutral-500 underline underline-offset-2"
        >
          Não sei meu CEP
        </a>
      )}

      {status === 'done' && (
        <div className="mt-4">
          <p className="mb-2 flex items-start gap-1.5 text-xs leading-relaxed text-neutral-500">
            <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>
              Entrega para <strong className="whitespace-nowrap text-ink">{cep}</strong>
              {location && <span className="whitespace-nowrap"> · {location}</span>}
            </span>
          </p>
          <div role="radiogroup" aria-label="Opções de frete" className="flex flex-col gap-2">
            {SHIPPING_OPTIONS.map((option) => {
              const selected = shipping.id === option.id
              const free = option.price === 0
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setShipping(option.id)}
                  className={cn(
                    'flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors',
                    selected ? 'border-cta bg-cta/[0.04]' : 'border-neutral-200 bg-white',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-4 shrink-0 items-center justify-center rounded-full border',
                      selected ? 'border-cta' : 'border-neutral-300',
                    )}
                  >
                    {selected && <span className="size-2 rounded-full bg-cta" />}
                  </span>
                  <span className="flex flex-1 flex-col">
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                      {option.name}
                      {option.highlight && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                          <Zap className="size-3" aria-hidden="true" />
                          {option.highlight}
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-neutral-500">{formatEta(option, extraDays)}</span>
                  </span>
                  <span className={cn('text-sm font-semibold', free ? 'text-success' : 'text-ink')}>
                    {free ? 'Grátis' : formatBRL(option.price)}
                  </span>
                </button>
              )
            })}
          </div>
          {extraDays > 0 && (
            <p className="mt-2 text-xs leading-relaxed text-amber-700">
              Prazos com +{extraDays} dias úteis de produção para modelo fora da lista.
            </p>
          )}
        </div>
      )}
    </section>
  )
}
