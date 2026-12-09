'use client'

import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CONTENT_ID, productParams, trackEvent } from '@/lib/meta-pixel'
import { ArrowRight, Check, ChevronDown, Gift, Lock, Package, RotateCcw, ShieldCheck, Timer, Truck, Undo2, Video } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Stars } from './stars'
import { formatBRL, useCart } from './cart-context'
import { ShippingCalculator } from './shipping-calculator'
import { CUSTOM_MODEL_EXTRA_DAYS } from '@/lib/shipping'
import { kitTotal, usePricing } from '@/lib/pricing'
import { KitSelector, UnitTabs } from './kit-selector'
import { requestCheckout } from '@/lib/checkout'
import { ProductColorNotice } from './product-color-notice'
import { cleanPlate, PLATE_MAX_LENGTH } from '@/lib/plate'
import { PlatePreview } from './plate-preview'
import { CarPicker, findCarByLabel, type CarSelection } from './car-picker'
import { CampaignCountdownText } from './campaign-countdown'
import { productContentQuery } from '@/lib/product-content.functions'
import { modelPhoto } from '@/lib/model-photo'

const PRODUCT_TITLE = 'IcedCar personalizado'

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

const inputCls =
  'h-12 w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-3 text-base text-ink placeholder:text-neutral-400 focus:border-cta focus:outline-none'

type Unit = {
  car: CarSelection
  manual: boolean
  custom: { brand: string; model: string; year: string }
  carView: string
  color: string
  plate: string
}
const emptyUnit = (manual = false, car?: CarSelection | null): Unit => ({
  car: car ?? { brand: null, model: null, year: '' },
  manual: car ? false : manual,
  custom: { brand: '', model: '', year: '' },
  carView: '',
  color: '',
  plate: '',
})
// O ano é opcional: só ajuda a equipe a acertar a geração do modelo.
const yearOk = (y: string) => y.length === 0 || y.length === 4
const carModelLabel = (car: CarSelection) =>
  car.brand && car.model && yearOk(car.year) ? `${car.brand.name === 'Outra' ? '' : car.brand.name + ' '}${car.model.name}${car.year ? ` ${car.year}` : ''}${car.category ? ` (${car.category})` : ''}` : ''
const isCustomComplete = (c: Unit['custom']) => !!(c.brand.trim() && c.model.trim() && yearOk(c.year))
const customText = (c: Unit['custom']) => [c.brand, c.model, c.year].map((v) => v.trim()).filter(Boolean).join(' ')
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

/** Rola até o próximo passo depois de uma escolha, sem roubar o foco do teclado. */
function goToStep(id: string) {
  if (typeof window === 'undefined') return
  window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 180)
}

function StepCard({ id, n, done, invalid, title, aside, children }: { id?: string; n: number; done: boolean; invalid?: boolean; title: React.ReactNode; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div
      id={id}
      className={cn(
        'scroll-mt-32 rounded-2xl bg-white p-4 shadow-sm ring-1 transition-shadow md:p-5',
        invalid ? 'ring-2 ring-red-400' : done ? 'ring-success/40' : 'ring-neutral-200',
      )}
    >
      <fieldset className="min-w-0">
        <legend className="mb-3 flex w-full items-center gap-2.5">
          <span
            className={cn('flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors', done ? 'bg-success text-white' : 'bg-ink text-white')}
            aria-hidden="true"
          >
            {done ? <Check className="size-4" strokeWidth={3} /> : n}
          </span>
          <span className="flex-1 text-base font-bold text-ink">{title}</span>
          {aside}
        </legend>
        {children}
      </fieldset>
    </div>
  )
}

export function ProductPurchase({
  initialManual = false,
  initialUnits = 1,
  initialCar,
}: {
  mode?: 'home' | 'customize'
  initialManual?: boolean
  initialUnits?: number
  /** Carro escolhido na home ("Marca Modelo"). Se não estiver no catálogo, vira o texto da busca. */
  initialCar?: string
}) {
  const presetCar = initialManual ? null : findCarByLabel(initialCar)
  // Uma personalização por unidade do kit; o formulário edita a unidade ativa.
  const [units, setUnits] = useState<Unit[]>(() => Array.from({ length: initialUnits }, (_, i) => emptyUnit(initialManual, i === 0 ? presetCar : null)))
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
  const doneCount = [carDone, !!carView, !!color.trim()].filter(Boolean).length
  const ready = units.every((x) => !unitError(x))

  const { addItem } = useCart()
  const { price: PRICE, compareAt: COMPARE_AT, discount } = usePricing()
  const total = kitTotal(units.length, PRICE)

  const { data: content } = useQuery(productContentQuery())
  const photo = !manual && car.brand && car.model ? modelPhoto(content, car.brand.name, car.model.name, carView) : null
  const carName = manual ? customLabel : car.brand && car.model ? `${car.brand.name} ${car.model.name}` : ''

  useEffect(() => {
    trackEvent('ViewContent', {
      ...productParams([{ price: PRICE, quantity: 1 }], PRICE),
      content_name: PRODUCT_TITLE,
    })
    // Veio da home com o carro escolhido: já começa no passo seguinte.
    if (presetCar) goToStep('passo-parte')
  }, [])

  const customizedRef = useRef(false)
  function trackCustomize(detail: string) {
    if (customizedRef.current) return
    customizedRef.current = true
    trackEvent('CustomizeProduct', { content_ids: [CONTENT_ID], content_type: 'product', content_name: detail })
  }
  useEffect(() => {
    if (presetCar?.brand && presetCar.model) trackCustomize(`${presetCar.brand.name} ${presetCar.model.name}`)
  }, [])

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

  const summary = [
    { label: 'Carro', value: carName },
    { label: 'Parte', value: carView },
    { label: 'Cor', value: color.trim() },
    { label: 'Placa', value: plate.trim() ? plate.toUpperCase() : 'Brinde · escolha seu nome' },
  ]

  return (
    <div id="comprar" className="scroll-mt-20">
      {/* Cabeçalho da página: oferta real com prazo de verdade. */}
      <div className="relative mb-4 flex flex-wrap items-center justify-between gap-2 overflow-hidden rounded-xl bg-graphite px-4 py-2.5 text-xs font-bold text-white md:mb-6">
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cta to-transparent" />
        <span className="flex items-center gap-1.5 uppercase tracking-wide"><Gift className="size-4 text-cta" aria-hidden="true" />Oferta especial · {discount}% OFF + copo de brinde</span>
        <span className="flex items-center gap-1.5 text-white/80"><Timer className="size-3.5 text-cta" aria-hidden="true" /><CampaignCountdownText prefix="termina em " className="text-white" /></span>
      </div>

      <div className="grid gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start md:gap-10">
        {/* Resumo: no computador fica fixo ao lado; no celular vira um cartão compacto no topo. */}
        <aside className="min-w-0 md:sticky md:top-28">
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-neutral-200">
            <div className="flex gap-3 p-3 md:block md:p-0">
              <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl bg-neutral-100 md:w-full md:rounded-none">
                <img
                  key={photo?.src ?? 'base'}
                  src={photo?.src ?? '/media/icedcar-main.webp'}
                  alt={photo?.alt ?? 'Cooler IcedCar personalizado com placa'}
                  className="size-full object-cover animate-in fade-in"
                  fetchPriority="high"
                />
                {photo?.exact && (
                  <span className="absolute bottom-2 left-2 hidden rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm md:inline">
                    Cooler {carName} feito por nós
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1 md:p-5">
                <h1 className="text-lg font-extrabold leading-tight text-ink md:text-2xl">
                  {carName ? <>Seu IcedCar <span className="text-cta">{carName}</span></> : 'Monte seu IcedCar'}
                </h1>
                <a href="#avaliacoes-resumo" className="mt-1 flex items-center gap-1.5 text-xs">
                  <Stars className="size-3" /><span className="font-bold text-ink">4,9</span><span className="text-neutral-500">· 661 avaliações</span>
                </a>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
                  <span className="text-xl font-extrabold text-ink md:text-3xl">{formatBRL(total)}</span>
                  <span className="text-xs text-neutral-400 line-through md:text-sm">{formatBRL(COMPARE_AT * units.length)}</span>
                  <span className="rounded bg-success/10 px-1.5 py-0.5 text-[11px] font-bold text-success">{discount}% OFF</span>
                </div>
                <p className="mt-0.5 text-[11px] text-neutral-500 md:text-xs">Frete grátis · placa e copo de brinde</p>

                <dl className="mt-4 hidden space-y-2 border-t border-neutral-100 pt-4 text-sm md:block">
                  {summary.map((s) => (
                    <div key={s.label} className="flex items-center justify-between gap-3">
                      <dt className="flex items-center gap-2 text-neutral-500">
                        <span className={cn('flex size-4 items-center justify-center rounded-full', s.value && s.label !== 'Placa' ? 'bg-success text-white' : 'bg-neutral-200')}>
                          {s.value && s.label !== 'Placa' && <Check className="size-2.5" strokeWidth={4} aria-hidden="true" />}
                        </span>
                        {s.label}
                      </dt>
                      <dd className={cn('truncate text-right font-semibold', s.value ? 'text-ink' : 'text-neutral-300')}>{s.value || 'a escolher'}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-4 hidden md:block"><PlatePreview text={plate} /></div>
              </div>
            </div>
          </div>
          <ul className="mt-4 hidden grid-cols-3 gap-2 text-center text-[11px] font-medium text-neutral-600 md:grid">
            {[
              { icon: ShieldCheck, t: 'Garantia de 2 anos' },
              { icon: RotateCcw, t: '7 dias para troca' },
              { icon: Lock, t: 'Compra segura' },
            ].map(({ icon: Icon, t }) => (
              <li key={t} className="flex flex-col items-center gap-1 rounded-xl bg-white p-3 ring-1 ring-neutral-200">
                <Icon className="size-4 text-success" aria-hidden="true" />{t}
              </li>
            ))}
          </ul>
        </aside>

        <div className="min-w-0">
          {/* Progresso: mostra que falta pouco. */}
          <div className="mb-4" aria-live="polite">
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
              <span className="text-ink">{doneCount === 3 ? 'Tudo pronto! Só finalizar 🎉' : `Passo ${Math.min(doneCount + 1, 3)} de 3`}</span>
              <span className="text-neutral-500">{doneCount === 3 ? '' : 'menos de 1 minuto'}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-neutral-200">
              <div className="h-full rounded-full bg-success transition-[width] duration-500" style={{ width: `${Math.max(8, (doneCount / 3) * 100)}%` }} />
            </div>
          </div>

          <div className="mb-4 empty:hidden"><KitSelector value={units.length} onChange={setKit} compact /></div>
          <UnitTabs count={units.length} active={active} done={units.map((x) => !unitError(x))} onSelect={(i) => { setActive(i); setError(null) }} />

          <div className="flex flex-col gap-3">
            <StepCard id="passo-carro" n={1} done={carDone} invalid={error?.step === 'passo-carro'} title={manual ? 'Informe seu carro' : 'Qual é o seu carro?'}>
              {!manual ? (
                <CarPicker
                  key={active}
                  initialQuery={active === 0 && !presetCar ? initialCar : undefined}
                  value={car}
                  onChange={(next) => {
                    setCar(next)
                    if (error) setError(null)
                    if (next.brand && next.model) {
                      trackCustomize(`${next.brand.name} ${next.model.name}`)
                      if (!carView) goToStep('passo-parte')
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
            </StepCard>

            <StepCard id="passo-parte" n={2} done={!!carView} invalid={error?.step === 'passo-parte'} title="Frente ou traseira?">
              <div className="grid grid-cols-2 gap-2">
                {[
                  { v: 'Frontal', d: 'Faróis e grade' },
                  { v: 'Traseira', d: 'Lanternas e placa' },
                ].map((o) => (
                  <button
                    key={o.v}
                    type="button"
                    aria-pressed={carView === o.v}
                    onClick={() => {
                      setCarView(o.v)
                      if (error) setError(null)
                      if (!color) goToStep('passo-cor')
                    }}
                    className={cn(
                      'relative flex min-h-16 flex-col items-center justify-center rounded-xl border-2 px-2 py-3 text-center text-sm leading-tight transition-colors',
                      carView === o.v ? 'border-cta bg-cta/5 font-bold text-cta' : 'border-neutral-200 bg-white font-semibold text-ink hover:border-neutral-400',
                    )}
                  >
                    {carView === o.v && <Check className="absolute right-2 top-2 size-4" strokeWidth={3} aria-hidden="true" />}
                    <span>{o.v}</span>
                    <span className="mt-0.5 text-[11px] font-normal text-neutral-500">{o.d}</span>
                  </button>
                ))}
              </div>
            </StepCard>

            <StepCard id="passo-cor" n={3} done={!!color.trim()} invalid={error?.step === 'passo-cor'} title="Cor do seu carro">
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7" role="radiogroup" aria-label="Cor do carro">
                {COLORS.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    role="radio"
                    aria-checked={color === c.name}
                    onClick={() => { setColor(c.name); setOtherColor(false); if (error) setError(null); if (!plate) goToStep('passo-placa') }}
                    className={cn('flex flex-col items-center gap-1 rounded-xl border-2 px-1 py-2 text-[11px] font-semibold transition-colors', color === c.name ? 'border-cta bg-cta/5 text-cta' : 'border-neutral-200 text-ink hover:border-neutral-400')}
                  >
                    <span className="size-7 rounded-full border border-black/15" style={{ backgroundColor: c.hex }} aria-hidden="true" />
                    {c.name}
                  </button>
                ))}
                <button
                  type="button"
                  role="radio"
                  aria-checked={otherColor || (!!color && !presetColor)}
                  onClick={() => { setOtherColor(true); if (presetColor) setColor('') }}
                  className={cn('flex flex-col items-center gap-1 rounded-xl border-2 px-1 py-2 text-[11px] font-semibold transition-colors', otherColor || (!!color && !presetColor) ? 'border-cta bg-cta/5 text-cta' : 'border-neutral-200 text-ink hover:border-neutral-400')}
                >
                  <span className="size-7 rounded-full border border-black/15 bg-[conic-gradient(#b3121b,#e6b400,#1f8a3b,#1f4fa3,#7a2fa3,#b3121b)]" aria-hidden="true" />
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
            </StepCard>

            <StepCard
              id="passo-placa"
              n={4}
              done={!!plate.trim()}
              title="Seu nome na placa"
              aside={<span className="rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-bold uppercase text-success">Grátis</span>}
            >
              <label htmlFor="plate-name" className="sr-only">Nome ou apelido na placa</label>
              <input
                id="plate-name"
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
                maxLength={PLATE_MAX_LENGTH}
                autoComplete="off"
                autoCapitalize="characters"
                placeholder="Seu nome ou apelido"
                className={cn(inputCls, 'font-mono uppercase tracking-widest')}
              />
              <p className="mt-1.5 flex justify-between text-[11px] text-neutral-500">
                <span>Opcional · até {PLATE_MAX_LENGTH} caracteres. Pode deixar para depois.</span>
                <span aria-live="polite">{plate.length}/{PLATE_MAX_LENGTH}</span>
              </p>
              <div className="mt-3 md:hidden"><PlatePreview text={plate} /></div>
            </StepCard>
          </div>

          <ul className="mt-4 space-y-2.5 rounded-2xl bg-success/5 p-4 text-sm text-ink">
            <li className="flex items-start gap-2.5">
              <Gift className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
              <span><strong>Placa e copo personalizado de brinde.</strong> Sem custo adicional.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Video className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
              <span><strong>Você aprova antes do envio.</strong> Após a confirmação do pagamento, nossa equipe combina os detalhes pelo WhatsApp e compartilha o andamento da montagem.</span>
            </li>
          </ul>

          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700">
              {error.message}
            </p>
          )}

          <div className="mt-5 hidden items-center justify-between rounded-xl border border-neutral-200 bg-white px-4 py-3 md:flex">
            <div>
              <p className="text-xs text-neutral-500">{units.length > 1 ? `${units.length} coolers` : 'Total'} · frete grátis</p>
              <p className="text-xl font-extrabold text-ink">{formatBRL(total)}</p>
            </div>
            <span className="rounded-full bg-success/10 px-2.5 py-1 text-xs font-bold text-success">você economiza {formatBRL(COMPARE_AT * units.length - total)}</span>
          </div>

          <button
            id="comprar-cta"
            type="button"
            onClick={handleAdd}
            className="mt-4 hidden h-14 w-full items-center justify-center gap-2 rounded-xl ic-cta text-base font-extrabold uppercase tracking-wide text-white active:scale-[0.99] md:flex"
          >
            Comprar agora <ArrowRight className="size-5" aria-hidden="true" />
          </button>
          <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-neutral-500">
            <li className="flex items-center gap-1"><Lock className="size-3.5" aria-hidden="true" /> Compra segura</li>
            <li className="flex items-center gap-1"><ShieldCheck className="size-3.5" aria-hidden="true" /> Garantia de 2 anos</li>
            <li className="flex items-center gap-1"><RotateCcw className="size-3.5" aria-hidden="true" /> 7 dias para troca</li>
            <li className="flex items-center gap-1"><Truck className="size-3.5" aria-hidden="true" /> Frete grátis</li>
          </ul>

          <div className="mt-6"><ShippingCalculator extraDays={manual ? CUSTOM_MODEL_EXTRA_DAYS : 0} /></div>

          <div id="avaliacoes-resumo" className="mt-6 rounded-2xl bg-white p-4 ring-1 ring-neutral-200">
            <div className="flex items-center gap-2">
              <Stars className="size-4" /><span className="text-sm font-bold text-ink">4,9 de 5</span><span className="text-xs text-neutral-500">· 661 avaliações</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-neutral-700">“Pedi inspirado na minha Hilux preta e quando chegou fiquei impressionado com o acabamento. Já virou a atração da garagem.”</p>
            <p className="mt-1 text-xs font-semibold text-neutral-500">Aldair Rodrigues · Toyota Hilux</p>
          </div>

          <div className="mt-4 divide-y divide-neutral-200 border-y border-neutral-200">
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
        </div>
      </div>

      {/* Barra fixa do celular: preço e botão sempre à mão. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-6px_20px_rgba(0,0,0,0.08)] backdrop-blur md:hidden">
        <div className="flex items-center gap-3">
          <div className="shrink-0 leading-tight">
            <p className="text-[11px] text-neutral-400 line-through">{formatBRL(COMPARE_AT * units.length)}</p>
            <p className="text-lg font-extrabold text-ink">{formatBRL(total)}</p>
            <p className="text-[10px] font-semibold text-success">frete grátis</p>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className={cn(
              'flex h-13 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-extrabold uppercase tracking-wide text-white transition-colors active:scale-[0.99]',
              ready ? 'ic-cta' : 'ic-cta opacity-90',
            )}
          >
            {ready ? 'Comprar agora' : `Continuar · ${doneCount}/3`} <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
