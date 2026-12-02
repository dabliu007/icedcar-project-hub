'use client'

import { useMemo, useState } from 'react'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAR_CATALOG } from '@/lib/car-catalog'

type Option = { code: string; name: string }

export type CarSelection = {
  category?: string
  brand: Option | null
  model: Option | null
  year: string
}

const CATEGORIES = Object.keys(CAR_CATALOG)

const MAX_RESULTS = 40

function normalize(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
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
  const { category = '', brand, model, year } = value
  const [query, setQuery] = useState('')

  const brands = useMemo<Option[]>(
    () => Object.keys(CAR_CATALOG[category] ?? {}).sort((x, y) => (x === 'Outra' ? 1 : y === 'Outra' ? -1 : x.localeCompare(y, 'pt-BR'))).map((n) => ({ code: n, name: n })),
    [category],
  )
  const deduped = useMemo<Option[]>(
    () => (brand ? (CAR_CATALOG[category]?.[brand.code] ?? []).map((n) => ({ code: n, name: n })) : []),
    [category, brand],
  )
  const models = { data: deduped }

  const filtered = useMemo(() => {
    const terms = normalize(query).split(/\s+/).filter(Boolean)
    if (!terms.length) return deduped
    return deduped.filter((m) => {
      const n = normalize(m.name)
      return terms.every((t) => n.includes(t))
    })
  }, [deduped, query])

  return (
    <div className="flex flex-col gap-3">
      <div>
        <label htmlFor="car-category">
          <SubLabel step="1.">Categoria</SubLabel>
        </label>
        <div className="grid grid-cols-3 gap-2" id="car-category" role="radiogroup" aria-label="Categoria do carro">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={category === c}
              onClick={() => { setQuery(''); onChange({ category: c, brand: null, model: null, year: '' }) }}
              className={cn(
                'min-h-11 min-w-0 rounded-lg border px-1 py-2 text-xs font-semibold leading-tight',
                category === c ? 'border-cta bg-cta/5 text-cta' : 'border-neutral-200 bg-white text-ink',
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {category && (
      <div>
        <label htmlFor="car-brand">
          <SubLabel step="2.">Marca</SubLabel>
        </label>
        <div className="relative">
          <select
            id="car-brand"
            value={brand?.code ?? ''}
            onChange={(e) => {
              const b = brands.find((x) => x.code === e.target.value) ?? null
              setQuery('')
              onChange({ category, brand: b, model: null, year: '' })
            }}
            className={cn(
              'h-11 w-full appearance-none rounded-lg border border-neutral-200 bg-white pl-3 pr-10 text-base focus:border-cta focus:outline-none disabled:opacity-60 sm:text-sm',
              brand ? 'text-ink' : 'text-neutral-400',
            )}
          >
            <option value="" disabled>
              Selecione a marca ({brands.length})
            </option>
            {brands.map((b) => (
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
      </div>
      )}

      {brand && (
        <div>
          <label htmlFor="car-model-search">
            <SubLabel step="3.">Modelo {brand.name}</SubLabel>
          </label>
          {model ? (
            <div className="flex min-h-11 items-center gap-2 rounded-lg border border-cta bg-cta/5 px-3 py-2">
              <Check className="size-4 shrink-0 text-cta" strokeWidth={3} aria-hidden="true" />
              <span className="min-w-0 flex-1 text-sm font-semibold leading-tight text-cta">{model.name}</span>
              <button
                type="button"
                onClick={() => onChange({ category, brand, model: null, year: '' })}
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
                  placeholder="Busque o modelo"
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
                          onClick={() => onChange({ category, brand, model: m, year: '' })}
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
          <label htmlFor="car-year">
            <SubLabel step="4.">Ano <span className="text-neutral-400">(opcional)</span></SubLabel>
          </label>
          <input
            id="car-year"
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={year}
            onChange={(e) => {
              const onlyNums = e.target.value.replace(/\D/g, '').slice(0, 4)
              onChange({ category, brand, model, year: onlyNums })
            }}
            placeholder="Ex.: 2022 (ajuda a acertar a geração)"
            autoComplete="off"
            className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-base text-ink placeholder:text-neutral-400 focus:border-cta focus:outline-none sm:text-sm"
          />
          {year.length > 0 && year.length < 4 && (
            <p className="mt-1 text-xs text-neutral-400">Digite os 4 números do ano (ex.: 2022)</p>
          )}
        </div>
      )}
    </div>
  )
}
