'use client'

import { useMemo, useState } from 'react'
import useSWRImmutable from 'swr/immutable'
import { Check, ChevronDown, Loader2, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

type Option = { code: string; name: string }

export type CarSelection = {
  brand: Option | null
  model: Option | null
  year: string
}

const fetcher = async (url: string): Promise<Option[]> => {
  const res = await fetch(url)
  if (!res.ok) throw new Error('fetch failed')
  return res.json()
}

const MAX_RESULTS = 40

function normalize(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

function Status({ loading, error, onRetry }: { loading: boolean; error: unknown; onRetry: () => void }) {
  if (loading)
    return (
      <p className="flex items-center gap-2 py-2 text-xs text-neutral-500">
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
        Carregando...
      </p>
    )
  if (error)
    return (
      <p className="py-2 text-xs text-red-700">
        Não foi possível carregar.{' '}
        <button type="button" onClick={onRetry} className="font-semibold underline underline-offset-2">
          Tentar novamente
        </button>
      </p>
    )
  return null
}

function SubLabel({ step, children }: { step: string; children: React.ReactNode }) {
  return (
    <span className="mb-1 block text-xs font-medium text-neutral-500">
      <span className="text-neutral-400">{step}</span> {children}
    </span>
  )
}

export function CarPicker({
  value,
  onChange,
}: {
  value: CarSelection
  onChange: (next: CarSelection) => void
}) {
  const { brand, model, year } = value
  const [query, setQuery] = useState('')

  const brands = useSWRImmutable('/api/fipe?list=popular', fetcher)
  const models = useSWRImmutable(brand ? `/api/fipe?brand=${brand.code}` : null, fetcher)
  const years = useSWRImmutable(brand && model ? `/api/fipe?brand=${brand.code}&model=${model.code}` : null, fetcher)

  // If the FIPE lookup fails, fall back to a generic year list so the purchase never blocks.
  const yearOptions: Option[] | undefined =
    years.data ??
    (years.error
      ? Array.from({ length: new Date().getFullYear() + 2 - 1980 }, (_, i) => {
          const y = String(new Date().getFullYear() + 1 - i)
          return { code: y, name: y }
        })
      : undefined)

  const filtered = useMemo(() => {
    const list = models.data ?? []
    const terms = normalize(query).split(/\s+/).filter(Boolean)
    if (!terms.length) return list
    return list.filter((m) => {
      const n = normalize(m.name)
      return terms.every((t) => n.includes(t))
    })
  }, [models.data, query])

  return (
    <div className="flex flex-col gap-3">
      <div>
        <label htmlFor="car-brand">
          <SubLabel step="1.">Marca</SubLabel>
        </label>
        <div className="relative">
          <select
            id="car-brand"
            value={brand?.code ?? ''}
            disabled={!brands.data}
            onChange={(e) => {
              const b = brands.data?.find((x) => x.code === e.target.value) ?? null
              setQuery('')
              onChange({ brand: b, model: null, year: '' })
            }}
            className={cn(
              'h-11 w-full appearance-none rounded-lg border border-neutral-200 bg-white pl-3 pr-10 text-base focus:border-cta focus:outline-none disabled:opacity-60 sm:text-sm',
              brand ? 'text-ink' : 'text-neutral-400',
            )}
          >
            <option value="" disabled>
              {brands.data ? `Selecione a marca (${brands.data.length})` : 'Carregando marcas...'}
            </option>
            {brands.data?.map((b) => (
              <option key={b.code} value={b.code} className="text-ink">
                {b.name}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          />
        </div>
        <Status loading={false} error={brands.error} onRetry={() => brands.mutate()} />
      </div>

      {brand && (
        <div>
          <label htmlFor="car-model-search">
            <SubLabel step="2.">Modelo {brand.name}</SubLabel>
          </label>
          {model ? (
            <div className="flex min-h-11 items-center gap-2 rounded-lg border border-cta bg-cta/5 px-3 py-2">
              <Check className="size-4 shrink-0 text-cta" strokeWidth={3} aria-hidden="true" />
              <span className="min-w-0 flex-1 text-sm font-semibold leading-tight text-cta">{model.name}</span>
              <button
                type="button"
                onClick={() => onChange({ brand, model: null, year: '' })}
                className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-neutral-500 underline underline-offset-2 hover:text-ink"
              >
                Trocar
              </button>
            </div>
          ) : (
            <>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
                  aria-hidden="true"
                />
                <input
                  id="car-model-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Busque o modelo. Ex.: Hilux SRX"
                  autoComplete="off"
                  className="h-11 w-full rounded-lg border border-neutral-200 bg-white pl-9 pr-9 text-base text-ink placeholder:text-neutral-400 focus:border-cta focus:outline-none sm:text-sm [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Limpar busca"
                    className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-neutral-400 hover:text-ink"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <Status loading={models.isLoading} error={models.error} onRetry={() => models.mutate()} />
              {models.data && (
                <>
                  <ul
                    role="listbox"
                    aria-label={`Modelos ${brand.name}`}
                    className="mt-2 max-h-64 overflow-y-auto overscroll-contain rounded-lg border border-neutral-200 bg-white"
                  >
                    {filtered.slice(0, MAX_RESULTS).map((m) => (
                      <li key={m.code} role="option" aria-selected={false}>
                        <button
                          type="button"
                          onClick={() => onChange({ brand, model: m, year: '' })}
                          className="w-full border-b border-neutral-100 px-3 py-2.5 text-left text-sm leading-tight text-ink last:border-b-0 hover:bg-neutral-50"
                        >
                          {m.name}
                        </button>
                      </li>
                    ))}
                    {filtered.length === 0 && (
                      <li className="px-3 py-3 text-sm text-neutral-500">Nenhum modelo encontrado.</li>
                    )}
                  </ul>
                  <p className="mt-1 text-[11px] text-neutral-400">
                    {filtered.length > MAX_RESULTS
                      ? `Mostrando ${MAX_RESULTS} de ${filtered.length} modelos. Digite para refinar.`
                      : `${filtered.length} ${filtered.length === 1 ? 'modelo' : 'modelos'}`}
                  </p>
                </>
              )}
            </>
          )}
        </div>
      )}

      {brand && model && (
        <div>
          <SubLabel step="3.">Ano</SubLabel>
          <Status loading={years.isLoading} error={null} onRetry={() => years.mutate()} />
          {yearOptions && (
            <div className="grid grid-cols-4 gap-2" role="group" aria-label="Ano do carro">
              {yearOptions.map((y) => (
                <button
                  key={y.code}
                  type="button"
                  aria-pressed={year === y.code}
                  onClick={() => onChange({ brand, model, year: y.code })}
                  className={cn(
                    'flex h-10 items-center justify-center rounded-lg border text-sm transition-colors',
                    year === y.code
                      ? 'border-cta bg-cta/5 font-semibold text-cta'
                      : 'border-neutral-200 bg-white font-medium text-ink hover:border-neutral-400',
                  )}
                >
                  {y.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
