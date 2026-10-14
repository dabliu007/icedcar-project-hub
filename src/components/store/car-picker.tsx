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

// Built-in brand list: never depends on the network.
const BRANDS: Option[] = [
  ['6', 'Audi'], ['7', 'BMW'], ['238', 'BYD'], ['245', 'Caoa Chery'], ['23', 'Chevrolet'],
  ['13', 'Citroën'], ['21', 'Fiat'], ['22', 'Ford'], ['240', 'GWM'], ['25', 'Honda'],
  ['26', 'Hyundai'], ['29', 'Jeep'], ['31', 'Kia'], ['33', 'Land Rover'], ['39', 'Mercedes-Benz'],
  ['41', 'Mitsubishi'], ['43', 'Nissan'], ['44', 'Peugeot'], ['47', 'Porsche'], ['185', 'RAM'],
  ['48', 'Renault'], ['56', 'Toyota'], ['59', 'Volkswagen'], ['58', 'Volvo'],
].map(([code, name]) => ({ code, name }))

async function getList(url: string): Promise<Option[]> {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), 12000)
  try {
    const res = await fetch(url, { signal: ctrl.signal })
    if (!res.ok) throw new Error('fetch failed')
    const data = await res.json()
    if (!Array.isArray(data) || !data.length) throw new Error('empty')
    return data
  } finally {
    clearTimeout(t)
  }
}

// Models: static snapshot served with the site first, live FIPE as backup.
const fetcher = async (key: string): Promise<Option[]> => {
  const code = key.replace('models:', '')
  try {
    return await getList(`/fipe/${code}.json`)
  } catch {
    return await getList(`/api/fipe?brand=${code}`)
  }
}

const MAX_RESULTS = 40

function normalize(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

const ENGINE_DISPLACEMENT = /^\d(\.\d)?$/
const BODY_PATTERNS: [RegExp, string][] = [
  [/\bsed(?:an|\.|ã|ãn)?\b/i, 'Sedan'],
  [/\bhatch(?:back)?\b/i, 'Hatch'],
]

function splitModel(name: string): { base: string; body: string | null } {
  const tokens = name.split(/\s+/).filter(Boolean)
  let cut = tokens.length
  for (let i = 0; i < tokens.length; i++) {
    if (ENGINE_DISPLACEMENT.test(tokens[i])) {
      cut = i
      break
    }
  }
  let body: string | null = null
  const base: string[] = []
  for (const token of tokens.slice(0, cut)) {
    const match = BODY_PATTERNS.find(([re]) => re.test(token))
    if (match) {
      body = body ?? match[1]
      continue
    }
    base.push(token)
  }
  return { base: base.join(' '), body }
}

function dedupeModels(models: Option[]): Option[] {
  const seen = new Map<string, Option>()
  for (const m of models) {
    const { base, body } = splitModel(m.name)
    if (!base) continue
    const label = body ? `${base} ${body}` : base
    const key = normalize(label)
    if (!seen.has(key)) seen.set(key, { code: m.code, name: label })
  }
  return [...seen.values()]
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

  const brands = { data: BRANDS, error: null as unknown, mutate: () => {} }
  const models = useSWRImmutable(brand ? `models:${brand.code}` : null, fetcher, {
    errorRetryCount: 4,
    errorRetryInterval: 1500,
    shouldRetryOnError: true,
  })

  const deduped = useMemo(() => dedupeModels(models.data ?? []), [models.data])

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
          <label htmlFor="car-year">
            <SubLabel step="3.">Ano</SubLabel>
          </label>
          <input
            id="car-year"
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={year}
            onChange={(e) => {
              const onlyNums = e.target.value.replace(/\D/g, '').slice(0, 4)
              onChange({ brand, model, year: onlyNums })
            }}
            placeholder="Digite o ano (ex.: 2022)"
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
