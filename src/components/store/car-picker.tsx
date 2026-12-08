'use client'

import { useId, useMemo, useRef, useState } from 'react'
import { Check, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { CAR_CATALOG } from '@/lib/car-catalog'

type Option = { code: string; name: string }

export type CarSelection = {
  category?: string
  brand: Option | null
  model: Option | null
  year: string
}

const MAX_RESULTS = 40
const cars = Object.entries(CAR_CATALOG).flatMap(([category, brands]) =>
  Object.entries(brands).filter(([brand]) => brand !== 'Outra').flatMap(([brand, models]) =>
    models.map((model) => ({ category, brand, model, label: `${brand} ${model}`, key: `${category}-${brand}-${model}` })),
  ),
).sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'))

function normalize(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

/** Recupera um carro do cat\u00e1logo pelo r\u00f3tulo "Marca Modelo" (ex.: vindo da busca r\u00e1pida da home). */
export function findCarByLabel(label: string | undefined, year = ''): CarSelection | null {
  if (!label) return null
  const wanted = normalize(label).trim()
  const car = cars.find((c) => normalize(c.label) === wanted)
  if (!car) return null
  return { category: car.category, brand: { code: car.brand, name: car.brand }, model: { code: car.model, name: car.model }, year: /^\d{4}$/.test(year) ? year : '' }
}

export function CarPicker({ value, onChange, hideYear = false, label = 'Marca ou modelo', initialQuery = '' }: { value: CarSelection; onChange: (next: CarSelection) => void; hideYear?: boolean; label?: string; initialQuery?: string }) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState(value.brand && value.model ? `${value.brand.name} ${value.model.name}` : initialQuery)
  const [open, setOpen] = useState(!!initialQuery && !value.model)
  const [active, setActive] = useState(-1)
  const filtered = useMemo(() => {
    const terms = normalize(query).trim().split(/\s+/).filter(Boolean)
    return terms.length ? cars.filter((car) => terms.every((term) => normalize(car.label).includes(term))) : []
  }, [query])
  const results = filtered.slice(0, MAX_RESULTS)
  const expanded = open && query.trim().length > 0

  function selectCar(car: (typeof cars)[number]) {
    onChange({ category: car.category, brand: { code: car.brand, name: car.brand }, model: { code: car.model, name: car.model }, year: '' })
    setQuery(car.label)
    setOpen(false)
    setActive(-1)
    inputRef.current?.focus()
  }

  function moveSelection(index: number) {
    setActive(index)
    document.getElementById(`${id}-option-${index}`)?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
        <label htmlFor={`${id}-search`} className="mb-1 block text-xs font-medium text-muted-foreground">{label}</label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            ref={inputRef}
            id={`${id}-search`}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={expanded}
            aria-controls={`${id}-results`}
            aria-activedescendant={expanded && active >= 0 ? `${id}-option-${active}` : undefined}
            value={query}
            onFocus={() => { if (!value.model) setOpen(true) }}
            onChange={(event) => {
              setQuery(event.target.value)
              setOpen(true)
              setActive(-1)
              if (value.brand || value.model) onChange({ brand: null, model: null, year: '' })
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') { setOpen(false); setActive(-1) }
              if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && results.length) {
                event.preventDefault()
                setOpen(true)
                moveSelection(event.key === 'ArrowDown' ? Math.min(active + 1, results.length - 1) : Math.max(active - 1, 0))
              }
              if (event.key === 'Enter' && expanded && active >= 0) {
                const car = results[active]
                if (car) { event.preventDefault(); selectCar(car) }
              }
            }}
            placeholder="Ex.: Hilux, Civic, Jeep Compass"
            autoComplete="off"
            className="h-11 min-w-0 bg-background pl-9 pr-11 text-base"
          />
          {query && (
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Limpar busca do carro" title="Limpar busca do carro" className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => {
              setQuery(''); setOpen(true); setActive(-1); onChange({ brand: null, model: null, year: '' }); inputRef.current?.focus()
            }}><X className="size-4" /></Button>
          )}
        </div>
        {expanded && (
          <>
            <ul id={`${id}-results`} role="listbox" aria-label="Carros encontrados" className="mt-2 max-h-64 overflow-y-auto overscroll-contain rounded-lg border border-border bg-background p-1">
              {results.map((car, index) => (
                <li key={car.key}>
                  <Button
                    id={`${id}-option-${index}`}
                    type="button"
                    variant="ghost"
                    role="option"
                    aria-selected={active === index}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => selectCar(car)}
                    className={cn('h-auto min-h-11 w-full justify-between gap-2 whitespace-normal px-3 py-2.5 text-left', active === index && 'bg-muted')}
                  >
                    <span className="min-w-0 break-words text-sm text-foreground">{car.label}</span>
                    <span className="shrink-0 text-[11px] font-normal text-muted-foreground">{car.category}</span>
                  </Button>
                </li>
              ))}
              {results.length === 0 && <li className="px-3 py-3 text-sm text-muted-foreground">Nenhum carro encontrado.</li>}
            </ul>
            <p role="status" className="mt-1 text-[11px] text-muted-foreground">{filtered.length} {filtered.length === 1 ? 'opção encontrada' : 'opções encontradas'}{filtered.length > MAX_RESULTS ? ` · ${MAX_RESULTS} exibidas` : ''}</p>
          </>
        )}
        {value.brand && value.model && !expanded && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-primary"><Check className="size-3.5 shrink-0" />{value.category} · {value.brand.name} {value.model.name}</p>
        )}
      </div>
      {!hideYear && value.brand && value.model && (
        <div>
          <label htmlFor={`${id}-year`} className="mb-1 block text-xs font-medium text-muted-foreground">Ano (opcional)</label>
          <Input id={`${id}-year`} inputMode="numeric" maxLength={4} value={value.year} onChange={(event) => onChange({ ...value, year: event.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="Ex.: 2022" autoComplete="off" className="h-11 bg-background text-base" />
          {value.year.length > 0 && value.year.length < 4 && <p className="mt-1 text-xs text-muted-foreground">Digite os 4 números do ano (ex.: 2022)</p>}
        </div>
      )}
    </div>
  )
}
