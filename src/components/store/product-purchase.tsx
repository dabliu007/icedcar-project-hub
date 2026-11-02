'use client'

import { useEffect, useRef, useState } from 'react'
import { CONTENT_ID, productParams, trackEvent } from '@/lib/meta-pixel'
import { ArrowRight, Check, ChevronDown, Gift, Package, RotateCcw, ShieldCheck, Truck, Undo2, Video } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Stars } from './stars'
import { formatBRL, useCart } from './cart-context'
import { ShippingCalculator } from './shipping-calculator'
import { CUSTOM_MODEL_EXTRA_DAYS } from '@/lib/shipping'
import { kitTotal, usePricing } from '@/lib/pricing'
import { KitSelector, UnitTabs } from './kit-selector'
import { BlackNovemberNotice } from './black-november'
import { requestCheckout } from '@/lib/checkout'
import { ProductColorNotice } from './product-color-notice'


import { CarPicker, type CarSelection } from './car-picker'

const carColors = [
  { name: 'Branco', hex: '#f5f5f5' },
  { name: 'Preto', hex: '#111111' },
  { name: 'Prata', hex: '#c0c4c8' },
  { name: 'Cinza', hex: '#6b7076' },
  { name: 'Vermelho', hex: '#c62828' },
  { name: 'Azul', hex: '#1e4fa3' },
  { name: 'Verde', hex: '#2e6b3f' },
  { name: 'Bege', hex: '#d8c3a0' },
] as const

import { SafePurchaseNotice } from '@/components/safe-purchase-notice'


const PRODUCT_TITLE = 'IcedCar personalizado'
const highlights = ['Gelado por 12h', '60 latas · 45 L']

const infoItems = [
  {
    icon: Package,
    title: 'Informações do envio',
    content:
      'Frete Grátis em cerca de 7 dias úteis ou Expresso por R$ 28,19 em até 3 dias úteis. Modelos fora da lista têm +7 dias úteis de produção. Você receberá o código de rastreio por e-mail.',
  },
  {
    icon: Undo2,
    title: 'Trocas e devoluções',
    content:
      'Você tem até 7 dias após o recebimento para solicitar troca ou devolução, conforme o Código de Defesa do Consumidor. Produto deve estar sem uso e na embalagem original.',
  },
]

function StepTitle({ n, done, children }: { n: number; done: boolean; children: React.ReactNode }) {
  return (
    <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
      <span
        className={cn(
          'flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition-colors',
          done ? 'bg-success text-white' : 'bg-neutral-100 text-neutral-500',
        )}
        aria-hidden="true"
      >
        {done ? <Check className="size-3" strokeWidth={3} /> : n}
      </span>
      {children}
    </span>
  )
}

const inputCls =
  'h-11 w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-3 text-base text-ink placeholder:text-neutral-400 focus:border-cta focus:outline-none sm:text-sm'

function StepCard({ n, done, title, aside, children }: { n: number; done: boolean; title: string; aside?: string; children: React.ReactNode }) {
  return (
    <section className={cn('rounded-2xl border bg-white p-4 shadow-sm transition-colors', done ? 'border-success/40' : 'border-neutral-200')}>
      <div className="mb-3 flex items-center gap-2.5">
        <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors', done ? 'bg-success text-white' : 'bg-ink text-white')} aria-hidden="true">
          {done ? <Check className="size-4" strokeWidth={3} /> : n}
        </span>
        <h2 className="flex-1 text-base font-bold text-ink">{title}</h2>
        {aside && <span className="text-xs font-medium text-neutral-500">{aside}</span>}
      </div>
      {children}
    </section>
  )
}

function OptionButton({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean
  onClick: () => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'flex min-h-10 items-center justify-center rounded-lg border px-2 py-2 text-center text-sm leading-tight transition-colors',
        selected
          ? 'border-cta bg-cta/5 font-semibold text-cta'
          : 'border-neutral-200 bg-white font-medium text-ink hover:border-neutral-400',
        className,
      )}
    >
      {children}
    </button>
  )
}

type Unit = {
  car: CarSelection
  manual: boolean
  custom: { brand: string; model: string; year: string }
  carView: string
  color: string
}
const emptyUnit = (manual = false): Unit => ({ car: { brand: null, model: null, year: '' }, manual, custom: { brand: '', model: '', year: '' }, carView: '', color: '' })
const carModelLabel = (car: CarSelection) =>
  car.brand && car.model && car.year.length === 4 ? `${car.brand.name === 'Outra' ? '' : car.brand.name + ' '}${car.model.name} ${car.year}${car.category ? ` (${car.category})` : ''}` : ''
const isCustomComplete = (c: Unit['custom']) => !!(c.brand.trim() && c.model.trim() && c.year.length === 4)
const customText = (c: Unit['custom']) => [c.brand, c.model, c.year].map((v) => v.trim()).filter(Boolean).join(' ')
function unitError(u: Unit): string | null {
  if (u.manual && !isCustomComplete(u.custom)) return 'Preencha a marca, o modelo e o ano do seu carro.'
  if (!u.manual && !u.car.brand) return 'Escolha a marca do seu carro.'
  if (!u.manual && !u.car.model) return 'Escolha o modelo do seu carro.'
  if (!u.manual && (!u.car.year || u.car.year.length !== 4)) return 'Digite o ano do seu carro (4 números).'
  if (!u.carView) return 'Escolha se deseja a parte frontal ou traseira do carro.'
  if (!u.color) return 'Escolha a cor do seu carro.'
  return null
}

export function ProductPurchase({ mode = 'home', initialManual = false, initialUnits = 1 }: { mode?: 'home' | 'customize'; initialManual?: boolean; initialUnits?: number }) {
  // Uma personalização por unidade do kit; o formulário edita a unidade ativa.
  const [units, setUnits] = useState<Unit[]>(() => Array.from({ length: initialUnits }, () => emptyUnit(initialManual)))
  const [active, setActive] = useState(0)
  const u = units[active] ?? units[0]
  const patch = (p: Partial<Unit>) => setUnits((prev) => prev.map((x, i) => (i === active ? { ...x, ...p } : x)))
  const { car, manual, custom, carView, color } = u
  const setCar = (car: CarSelection) => patch({ car })
    const setCustom = (f: (c: Unit['custom']) => Unit['custom']) => patch({ custom: f(u.custom) })
  const setCarView = (carView: string) => patch({ carView })
  const setColor = (color: string) => patch({ color })
  const model = carModelLabel(car)
  const customComplete = isCustomComplete(custom)
  const customLabel = customText(custom)
  const [error, setError] = useState<string | null>(null)

  function setKit(n: number) {
    setUnits((prev) => Array.from({ length: n }, (_, i) => prev[i] ?? emptyUnit(initialManual)))
    setActive((a) => Math.min(a, n - 1))
    setError(null)
  }

  const carDone = manual ? customComplete : !!model

  const { addItem } = useCart()
  const { price: PRICE, compareAt: COMPARE_AT, discount } = usePricing()

  useEffect(() => {
    trackEvent('ViewContent', {
      ...productParams([{ price: PRICE, quantity: 1 }], PRICE),
      content_name: PRODUCT_TITLE,
    })
  }, [])

  const customizedRef = useRef(false)
  function trackCustomize(detail: string) {
    if (customizedRef.current) return
    customizedRef.current = true
    trackEvent('CustomizeProduct', { content_ids: [CONTENT_ID], content_type: 'product', content_name: detail })
  }

  function handleAdd() {
    for (let i = 0; i < units.length; i++) {
      const message = unitError(units[i])
      if (message) {
        setActive(i)
        setError(units.length > 1 ? `Cooler ${i + 1}: ${message}` : message)
        document.getElementById('personalizar')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        return
      }
    }
    setError(null)
    const total = kitTotal(units.length)
    trackEvent('AddToCart', {
      ...productParams([{ price: total / units.length, quantity: units.length }], total),
      content_name: PRODUCT_TITLE,
    })
    for (const unit of units) {
      addItem({
        title: PRODUCT_TITLE,
        description: [unit.manual ? customText(unit.custom) : carModelLabel(unit.car), unit.carView, `Cor ${unit.color}`].filter(Boolean).join(' · '),
        price: PRICE,
        customModel: unit.manual,
      })
    }
    requestCheckout()
  }

  return (
    <div id="comprar" className="flex scroll-mt-20 flex-col">
      {mode === 'home' && (
        <>
          <h1 className="text-pretty text-2xl font-bold leading-tight tracking-tight text-ink sm:text-3xl">
            O cooler que tem a cara do seu carro
          </h1>
          <a href="#avaliacoes" className="mt-2 flex w-fit items-center gap-1.5 text-sm">
            <Stars className="size-3.5" />
            <span className="font-semibold text-ink">4,9</span>
            <span className="text-neutral-500 underline-offset-2 hover:underline">· 661 avaliações</span>
          </a>

          <div className="mt-5">
            <div className="flex items-baseline gap-2">
              <span className="text-sm text-neutral-400 line-through">{formatBRL(COMPARE_AT)}</span>
              <span className="text-xs font-semibold text-success">{discount}% OFF</span>
            </div>
            <div className="text-3xl font-bold tracking-tight text-ink">{formatBRL(PRICE)}</div>
          </div>

          <ul className="mt-5 flex flex-wrap gap-2">
            {highlights.map((h) => (
              <li
                key={h}
                className="flex items-center gap-1.5 rounded-full border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-600"
              >
                <Check className="size-3.5 shrink-0 text-success" strokeWidth={2.5} aria-hidden="true" />
                {h}
              </li>
            ))}
          </ul>

        </>
      )}
      {mode === 'customize' && (
        <div className="mb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-store-dark px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-store-on-dark">
            🔥 Black November · 38% OFF + copo brinde
          </span>
          <h1 className="mt-3 text-2xl font-extrabold leading-tight text-ink">Personalize seu IcedCar</h1>
          <p className="mt-1 text-sm text-neutral-500">3 passos rápidos · válido enquanto durarem os estoques</p>
        </div>
      )}
        <>
          <div
            id="personalizar"
            className={cn('scroll-mt-24', mode === 'home' && 'mt-6 rounded-2xl border border-neutral-200 bg-neutral-50/60 p-4')}
          >
            {mode === 'home' && (
              <>
                <div className="mb-4 flex items-center justify-between border-b border-neutral-200 pb-3">
                  <h2 className="text-base font-semibold text-ink">{units.length > 1 ? `Personalize seus ${units.length} coolers` : 'Personalize o seu'}</h2>
                  <span className="text-xs text-neutral-500">3 passos rápidos</span>
                </div>
                <BlackNovemberNotice className="mb-4" />
              </>
            )}
            <div className="mb-6"><KitSelector value={units.length} onChange={setKit} compact={mode === 'customize'} /></div>
            <UnitTabs count={units.length} active={active} done={units.map((x) => !unitError(x))} onSelect={(i) => { setActive(i); setError(null) }} />

            <fieldset className="min-w-0">
              <legend>
                <StepTitle n={1} done={carDone}>{manual ? 'Informe seu carro' : 'Seu carro'}</StepTitle>
              </legend>
              {!manual ? (
                <CarPicker
                  key={active}
                  value={car}
                  onChange={(next) => {
                    setCar(next)
                    if (error) setError(null)
                    if (next.brand && next.model && next.year.length === 4) {
                      trackCustomize(`${next.brand.name} ${next.model.name} ${next.year}`)
                    }
                  }}
                />
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-2">
                      <label htmlFor="custom-brand" className="mb-1 block text-xs text-neutral-500">Marca</label>
                      <input id="custom-brand" value={custom.brand} onChange={(e) => setCustom((c) => ({ ...c, brand: e.target.value }))} placeholder="Ex.: Jeep" autoComplete="off" className={inputCls} />
                    </div>
                    <div>
                      <label htmlFor="custom-model" className="mb-1 block text-xs text-neutral-500">Modelo</label>
                      <input id="custom-model" value={custom.model} onChange={(e) => setCustom((c) => ({ ...c, model: e.target.value }))} placeholder="Ex.: Compass" autoComplete="off" className={inputCls} />
                    </div>
                    <div>
                      <label htmlFor="custom-year" className="mb-1 block text-xs text-neutral-500">Ano</label>
                      <input
                        id="custom-year"
                        value={custom.year}
                        inputMode="numeric"
                        maxLength={4}
                        onChange={(e) => setCustom((c) => ({ ...c, year: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                        onBlur={() => customComplete && trackCustomize(`${customLabel} (sob medida)`)}
                        placeholder="Ex.: 2023"
                        autoComplete="off"
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800">
                    Modelos fora da lista são produzidos sob medida: acrescente 7 dias úteis ao prazo de entrega.
                  </p>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  patch({ manual: !manual, car: { brand: null, model: null, year: '' }, custom: { brand: '', model: '', year: '' } })
                }}
                className="mt-2 text-left text-xs font-medium text-cta underline underline-offset-2"
              >
                {manual ? 'Voltar para a lista de modelos' : 'Não encontrou seu carro? Digite aqui'}
              </button>
            </fieldset>

            <fieldset className="mt-5 min-w-0">
              <legend>
                <StepTitle n={2} done={!!carView}>Parte do carro</StepTitle>
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { v: 'Frontal', d: 'Faróis e grade' },
                  { v: 'Traseira', d: 'Lanternas e placa' },
                ].map((o) => (
                  <OptionButton
                    key={o.v}
                    selected={carView === o.v}
                    onClick={() => {
                      setCarView(o.v)
                      if (error) setError(null)
                    }}
                    className="flex-col"
                  >
                    <span>{o.v}</span>
                    <span className="text-[11px] font-normal text-neutral-500">{o.d}</span>
                  </OptionButton>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-5 min-w-0">
              <legend>
                <StepTitle n={3} done={!!color}>
                  Cor do carro{color && <span className="font-normal text-neutral-500">: {color}</span>}
                </StepTitle>
              </legend>
              <div className="flex flex-wrap gap-2.5">
                {carColors.map((c) => {
                  const selected = color === c.name
                  return (
                    <button
                      key={c.name}
                      type="button"
                      aria-pressed={selected}
                      aria-label={c.name}
                      title={c.name}
                      onClick={() => {
                        setColor(c.name)
                        if (error) setError(null)
                      }}
                      className={cn(
                        'size-9 rounded-full border border-neutral-300 transition-transform',
                        selected ? 'ring-2 ring-cta ring-offset-2' : 'hover:scale-105',
                      )}
                      style={{ backgroundColor: c.hex }}
                    />
                  )
                })}
              </div>
            </fieldset>

            <div className="mt-3"><ProductColorNotice /></div>
            <ul className="mt-6 space-y-2.5 border-t border-neutral-200 pt-5 text-sm text-ink">
              <li className="flex items-start gap-2.5">
                <Gift className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                <span><strong>Placa de brinde</strong> {units.length > 1 ? '— uma para cada cooler, ' : '— '}nome escolhido no checkout.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Video className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                <span><strong>Acompanhe a montagem</strong> pelo WhatsApp; só enviamos após sua aprovação.</span>
              </li>
            </ul>
          </div>

            <div className="mt-3 flex items-start gap-3 rounded-xl border border-success/30 bg-success/5 p-3">
              <Video className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
              <p className="text-sm leading-snug text-ink">
                Após a confirmação da sua compra você acompanha o processo de montagem do seu cooler através do
                WhatsApp seja por envio de vídeos ou vídeo chamada. O produto só é despachado após confirmação de
                que ele está personalizado da forma como o cliente gostaria.
              </p>
            </div>

          </div>


          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700">
              {error}
            </p>
          )}

          <button
            id="comprar-cta"
            type="button"
            onClick={handleAdd}
            className="mt-5 flex h-14 items-center justify-center gap-2 rounded-xl bg-cta text-base font-bold uppercase tracking-wide text-white shadow-lg shadow-cta/25 transition-colors hover:bg-cta-hover active:scale-[0.99]"
          >
            Comprar agora <ArrowRight className="size-5" aria-hidden="true" />
          </button>
        </>


      {mode === 'home' && (
        <>
          <ShippingCalculator extraDays={manual ? CUSTOM_MODEL_EXTRA_DAYS : 0} />


      <ul className="mt-5 flex justify-between gap-2 text-[11px] text-neutral-500">
        {[
          { icon: ShieldCheck, label: 'Garantia de 2 anos' },
          { icon: RotateCcw, label: '7 dias para troca' },
          { icon: Truck, label: 'Envio para todo Brasil' },
        ].map((t) => (
          <li key={t.label} className="flex items-center gap-1.5">
            <t.icon className="size-4 shrink-0 text-neutral-400" aria-hidden="true" />
            {t.label}
          </li>
        ))}
      </ul>

      <SafePurchaseNotice className="mt-5" />

      <div className="mt-6 divide-y divide-neutral-100 border-y border-neutral-100">
        {infoItems.map((item) => (
          <details key={item.title} className="group">
            <summary className="flex cursor-pointer list-none items-center gap-3 py-3.5 text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
              <item.icon className="size-4 text-neutral-400" aria-hidden="true" />
              <span className="flex-1">{item.title}</span>
              <ChevronDown className="size-4 text-neutral-400 transition-transform group-open:rotate-180" />
            </summary>
            <p className="pb-4 pl-7 text-sm leading-relaxed text-neutral-500">{item.content}</p>
          </details>
        ))}
        </div>
        </>
      )}
    </div>

  )
}
