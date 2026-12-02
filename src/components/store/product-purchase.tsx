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
import { LiquidaNatalNotice } from './liquida-natal'
import { requestCheckout } from '@/lib/checkout'
import { ProductColorNotice } from './product-color-notice'
import { CoolerPreview } from './cooler-preview'
import { PlatePreview } from './plate-preview'


import { CarPicker, type CarSelection } from './car-picker'

import { SafePurchaseNotice } from '@/components/safe-purchase-notice'


const PRODUCT_TITLE = 'IcedCar personalizado'
const highlights = ['Gelado por 12h', '60 latas · 45 L']

const infoItems = [
  {
    icon: Package,
    title: 'Informações do envio',
    content:
      'Frete Grátis em cerca de 7 dias úteis ou Expresso por R$ 28,00 em até 3 dias úteis. Modelos fora da lista têm +7 dias úteis de produção. Você receberá o código de rastreio por e-mail.',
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
    <span className="mb-3 flex items-center gap-2.5 text-base font-bold text-ink">
      <span
        className={cn(
          'flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors',
          done ? 'bg-success text-white' : 'bg-cta text-white',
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
  plate: string
}
const emptyUnit = (manual = false): Unit => ({ car: { brand: null, model: null, year: '' }, manual, custom: { brand: '', model: '', year: '' }, carView: '', color: '', plate: '' })
// O ano é opcional: só ajuda a equipe a acertar a geração do modelo.
const yearOk = (y: string) => y.length === 0 || y.length === 4
const carModelLabel = (car: CarSelection) =>
  car.brand && car.model && yearOk(car.year) ? `${car.brand.name === 'Outra' ? '' : car.brand.name + ' '}${car.model.name}${car.year ? ` ${car.year}` : ''}${car.category ? ` (${car.category})` : ''}` : ''
const isCustomComplete = (c: Unit['custom']) => !!(c.brand.trim() && c.model.trim() && yearOk(c.year))
const customText = (c: Unit['custom']) => [c.brand, c.model, c.year].map((v) => v.trim()).filter(Boolean).join(' ')
const cleanPlate = (v: string) => v.replace(/[^a-zA-Z0-9À-ú ]/g, '').slice(0, 7)
const COLORS = [
  { name: 'Preto', hex: '#111111' },
  { name: 'Branco', hex: '#f5f5f5' },
  { name: 'Prata', hex: '#c0c4c8' },
  { name: 'Cinza', hex: '#6b7075' },
  { name: 'Vermelho', hex: '#b3121b' },
  { name: 'Azul', hex: '#1f4fa3' },
]
type StepId = 'passo-carro' | 'passo-parte' | 'passo-cor'
function unitError(u: Unit): { step: StepId; message: string } | null {
  if (u.manual && !(u.custom.brand.trim() && u.custom.model.trim())) return { step: 'passo-carro', message: 'Preencha a marca e o modelo do seu carro.' }
  if (u.manual && !yearOk(u.custom.year)) return { step: 'passo-carro', message: 'O ano precisa ter 4 números (ou deixe em branco).' }
  if (!u.manual && !u.car.brand) return { step: 'passo-carro', message: 'Escolha a marca do seu carro.' }
  if (!u.manual && !u.car.model) return { step: 'passo-carro', message: 'Escolha o modelo do seu carro.' }
  if (!u.manual && !yearOk(u.car.year)) return { step: 'passo-carro', message: 'O ano precisa ter 4 números (ou deixe em branco).' }
  if (!u.carView) return { step: 'passo-parte', message: 'Escolha a parte do carro: frontal ou traseira.' }
  if (!u.color.trim()) return { step: 'passo-cor', message: 'Escolha a cor do seu carro.' }
  return null
}

export function ProductPurchase({ mode = 'home', initialManual = false, initialUnits = 1 }: { mode?: 'home' | 'customize'; initialManual?: boolean; initialUnits?: number }) {
  // Uma personalização por unidade do kit; o formulário edita a unidade ativa.
  const [units, setUnits] = useState<Unit[]>(() => Array.from({ length: initialUnits }, () => emptyUnit(initialManual)))
  const [active, setActive] = useState(0)
  const u = units[active] ?? units[0]
  const patch = (p: Partial<Unit>) => setUnits((prev) => prev.map((x, i) => (i === active ? { ...x, ...p } : x)))
  const { car, manual, custom, carView, color, plate } = u
  const setCar = (car: CarSelection) => patch({ car })
  const setCustom = (f: (c: Unit['custom']) => Unit['custom']) => patch({ custom: f(u.custom) })
  const setCarView = (carView: string) => patch({ carView })
  const setColor = (color: string) => patch({ color })
  const setPlate = (plate: string) => patch({ plate: cleanPlate(plate) })
  const model = carModelLabel(car)
  const customComplete = isCustomComplete(custom)
  const customLabel = customText(custom)
  const [error, setErrorState] = useState<{ step: StepId | null; message: string } | null>(null)
  const setError = (message: string | null, step: StepId | null = null) => setErrorState(message ? { step, message } : null)
  const [otherColor, setOtherColor] = useState(false)
  const presetColor = COLORS.some((c) => c.name === color)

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
      const problem = unitError(units[i])
      if (problem) {
        setActive(i)
        setError(units.length > 1 ? `Cooler ${i + 1}: ${problem.message}` : problem.message, problem.step)
        // Leva o cliente direto ao passo que falta, depois que a unidade ativa for renderizada.
        requestAnimationFrame(() => document.getElementById(problem.step)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
        return
      }
    }
    setError(null)
    const total = kitTotal(units.length, PRICE)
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
        plate: unit.plate.trim().toUpperCase() || undefined,
      })
    }
    requestCheckout()
  }

  return (
    <div id="comprar" className={cn('scroll-mt-20', mode === 'customize' ? 'grid gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-start md:gap-8' : 'flex flex-col')}>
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
        <div className="min-w-0 md:sticky md:top-28">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-store-dark px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-store-on-dark">
            🎄 Liquida Natal · {discount}% OFF no Pix
          </span>
          <h1 className="mt-3 text-2xl font-extrabold leading-tight text-ink">Personalize seu IcedCar</h1>
          <p className="mt-1 text-sm text-neutral-500">Veja como fica enquanto escolhe. Preço da Liquida Natal somente no Pix até 18/12/2026, com copo personalizado de brinde.</p>
          <div className="mt-4">
            <CoolerPreview
              brand={manual ? custom.brand.trim() : car.brand?.name ?? ''}
              model={manual ? custom.model.trim() : car.model?.name ?? ''}
              view={carView}
              color={color}
              plate={plate}
              units={units.length}
              total={kitTotal(units.length, PRICE)}
              compareAt={COMPARE_AT}
              discount={discount}
            />
          </div>
        </div>
      )}
        <div className="min-w-0 flex flex-col">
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
                <LiquidaNatalNotice className="mb-4" />
              </>
            )}
            <div className="mb-6"><KitSelector value={units.length} onChange={setKit} compact={mode === 'customize'} /></div>
            <UnitTabs count={units.length} active={active} done={units.map((x) => !unitError(x))} onSelect={(i) => { setActive(i); setError(null) }} />

            <div id="passo-carro" className={cn('scroll-mt-28 rounded-2xl bg-white p-4 shadow-sm ring-1', error?.step === 'passo-carro' ? 'ring-2 ring-red-400' : 'ring-neutral-100')}><fieldset className="min-w-0">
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
                    if (next.brand && next.model) {
                      trackCustomize(`${next.brand.name} ${next.model.name}`)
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
                      <label htmlFor="custom-year" className="mb-1 block text-xs text-neutral-500">Ano (opcional)</label>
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
            </fieldset></div>

            <div id="passo-parte" className={cn('mt-3 scroll-mt-28 rounded-2xl bg-white p-4 shadow-sm ring-1', error?.step === 'passo-parte' ? 'ring-2 ring-red-400' : 'ring-neutral-100')}><fieldset className="min-w-0">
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
            </fieldset></div>

            <div id="passo-cor" className={cn('mt-3 scroll-mt-28 rounded-2xl bg-white p-4 shadow-sm ring-1', error?.step === 'passo-cor' ? 'ring-2 ring-red-400' : 'ring-neutral-100')}><fieldset className="min-w-0">
              <legend>
                <StepTitle n={3} done={!!color.trim()}>
                  Cor do carro
                </StepTitle>
              </legend>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7" role="radiogroup" aria-label="Cor do carro">
                {COLORS.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    role="radio"
                    aria-checked={color === c.name}
                    onClick={() => { setColor(c.name); setOtherColor(false); if (error) setError(null) }}
                    className={cn('flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-[11px] font-medium transition-colors', color === c.name ? 'border-cta bg-cta/5 text-cta' : 'border-neutral-200 text-ink hover:border-neutral-400')}
                  >
                    <span className="size-6 rounded-full border border-black/15" style={{ backgroundColor: c.hex }} aria-hidden="true" />
                    {c.name}
                  </button>
                ))}
                <button
                  type="button"
                  role="radio"
                  aria-checked={otherColor || (!!color && !presetColor)}
                  onClick={() => { setOtherColor(true); if (presetColor) setColor('') }}
                  className={cn('flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-[11px] font-medium transition-colors', otherColor || (!!color && !presetColor) ? 'border-cta bg-cta/5 text-cta' : 'border-neutral-200 text-ink hover:border-neutral-400')}
                >
                  <span className="size-6 rounded-full border border-black/15 bg-[conic-gradient(#b3121b,#e6b400,#1f8a3b,#1f4fa3,#7a2fa3,#b3121b)]" aria-hidden="true" />
                  Outra
                </button>
              </div>
              {(otherColor || (!!color && !presetColor)) && (
                <>
                  <label htmlFor="car-color" className="sr-only">Qual a cor do seu carro?</label>
                  <input id="car-color" autoFocus value={color} onChange={(event) => { setColor(event.target.value); if (error) setError(null) }} onBlur={() => setColor(color.trim())} maxLength={60} placeholder="Ex.: Branco pérola, cinza grafite, azul metálico" className={cn(inputCls, 'mt-2')} />
                </>
              )}
              <div className="mt-2"><ProductColorNotice /></div>
            </fieldset></div>

            <div className="mt-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-neutral-100"><fieldset className="min-w-0">
              <legend>
                <StepTitle n={4} done={!!plate.trim()}>
                  Nome na placa <span className="ml-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-bold uppercase text-success">Brinde</span>
                </StepTitle>
              </legend>
              <label htmlFor="plate-name" className="sr-only">Nome ou apelido na placa</label>
              <input
                id="plate-name"
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
                maxLength={7}
                autoComplete="off"
                autoCapitalize="characters"
                placeholder="Seu nome ou apelido"
                className={cn(inputCls, 'font-mono uppercase tracking-widest')}
              />
              <p className="mt-1.5 flex justify-between text-[11px] text-neutral-500">
                <span>Até 7 letras ou números. Pode deixar para o pagamento.</span>
                <span aria-live="polite">{plate.length}/7</span>
              </p>
              {mode === 'home' && <div className="mt-3"><PlatePreview text={plate} /></div>}
            </fieldset></div>

            <ul className="mt-4 space-y-2.5 rounded-2xl bg-success/5 p-4 text-sm text-ink">
              <li className="flex items-start gap-2.5">
                <Gift className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                <span><strong>A placa é brinde.</strong> Uma placa personalizada para cada cooler, sem custo adicional.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Video className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                <span><strong>Acompanhe a montagem pelo WhatsApp.</strong> Após a confirmação do pagamento, nossa equipe combina os detalhes com você e compartilha o andamento da montagem. Enviamos seu cooler somente após sua aprovação.</span>
              </li>
            </ul>
          </div>


          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700">
              {error.message}
            </p>
          )}

          <div className="mt-5 flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-4 py-3">
            <div>
              <p className="text-xs text-neutral-500">{units.length > 1 ? `${units.length} coolers` : 'Total'} · frete grátis</p>
              <p className="text-xl font-extrabold text-ink">{formatBRL(kitTotal(units.length, PRICE))} <span className="text-xs font-medium text-neutral-500">no Pix</span></p>
            </div>
            <span className="rounded-full bg-success/10 px-2.5 py-1 text-xs font-bold text-success">{discount}% OFF</span>
          </div>

          <button
            id="comprar-cta"
            type="button"
            onClick={handleAdd}
            className="mt-5 flex h-14 items-center justify-center gap-2 rounded-xl bg-cta text-base font-bold uppercase tracking-wide text-white shadow-lg shadow-cta/25 transition-colors hover:bg-cta-hover active:scale-[0.99]"
          >
            Comprar agora <ArrowRight className="size-5" aria-hidden="true" />
          </button>
          {mode === 'customize' && (
            <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-neutral-500">
              <li className="flex items-center gap-1"><ShieldCheck className="size-3.5" aria-hidden="true" /> Garantia de 2 anos</li>
              <li className="flex items-center gap-1"><RotateCcw className="size-3.5" aria-hidden="true" /> 7 dias para troca</li>
              <li className="flex items-center gap-1"><Truck className="size-3.5" aria-hidden="true" /> Frete grátis</li>
            </ul>
          )}
        </div>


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
