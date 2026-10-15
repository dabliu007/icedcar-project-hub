'use client'

import { useEffect, useRef, useState } from 'react'
import { CONTENT_ID, productParams, trackEvent } from '@/lib/meta-pixel'
import { ArrowRight, Check, ChevronDown, Lock, Package, RotateCcw, ShieldCheck, Sparkles, Truck, Undo2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Stars } from './stars'
import { formatBRL, useCart } from './cart-context'
import { PlatePreview } from './plate-preview'
import { ShippingCalculator } from './shipping-calculator'
import { CUSTOM_MODEL_EXTRA_DAYS } from '@/lib/shipping'
import { COMPARE_AT, PRICE } from '@/lib/pricing'


import { CarPicker, type CarSelection } from './car-picker'
import { SecureRedirectOverlay } from './secure-redirect-overlay'
import heroBg from '@/assets/icedcar-amarok-hero.webp.asset.json'
import socialProof from '@/assets/clientes-icedcar.webp.asset.json'
import { Link, useNavigate, useRouter } from '@tanstack/react-router'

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
const REDIRECT_DELAY_MS = 5000
const EXTERNAL_CHECKOUT_URL = 'https://checkout.icecar.com.br/VCCL1O8SDA04'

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

export function ProductPurchase({ mode = 'home' }: { mode?: 'home' | 'customize' }) {
  const { addItem, setOpen } = useCart()
  const navigate = useNavigate()
  const router = useRouter()
  useEffect(() => {
    void router.preloadRoute({ to: '/checkout' }).catch(() => {})
  }, [router])
  const [car, setCar] = useState<CarSelection>({ brand: null, model: null, year: '' })
  const model =
    car.brand && car.model && car.year.length === 4 ? `${car.brand.name} ${car.model.name} ${car.year}` : ''
  const [manual, setManual] = useState(false)
  const [custom, setCustom] = useState({ brand: '', model: '', year: '' })
  const customComplete = !!(custom.brand.trim() && custom.model.trim() && custom.year.length === 4)
  const customLabel = [custom.brand, custom.model, custom.year].map((v) => v.trim()).filter(Boolean).join(' ')
  const [carView, setCarView] = useState('')
  const [color, setColor] = useState('')
  const [plateName, setPlateName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [redirecting, setRedirecting] = useState(false)

  const carDone = manual ? customComplete : !!model
  const carLabel = manual ? (customComplete ? customLabel : '') : model
  const doneCount = [carDone, !!carView, !!color, !!plateName.trim()].filter(Boolean).length

  const discount = Math.round((1 - PRICE / COMPARE_AT) * 100)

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

  function handleAdd(openCart: boolean) {
    let message: string | null = null
    if (manual && !customComplete) message = 'Preencha a marca, o modelo e o ano do seu carro.'
    else if (!manual && !car.brand) message = 'Escolha a marca do seu carro.'
    else if (!manual && !car.model) message = 'Escolha o modelo do seu carro.'
    else if (!manual && (!car.year || car.year.length !== 4)) message = 'Digite o ano do seu carro (4 números).'
    else if (!carView) message = 'Escolha se deseja a parte frontal ou traseira do carro.'
    else if (!color) message = 'Escolha a cor do seu carro.'
    if (message) {
      setError(message)
      document.getElementById('personalizar')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setError(null)
    addItem({
      title: PRODUCT_TITLE,
      description: [
        manual ? `${customLabel} (sob medida)` : model,
        `Parte do carro: ${carView}`,
        `Cor: ${color}`,
        plateName.trim() && `Placa: ${plateName.trim().toUpperCase()}`,
      ]
        .filter(Boolean)
        .join(' • '),
      price: PRICE,
      customModel: manual,
    })
    trackEvent('AddToCart', {
      ...productParams([{ price: PRICE, quantity: 1 }], PRICE),
      content_name: PRODUCT_TITLE,
    })
    void openCart; void setOpen
    setRedirecting(true)
    window.setTimeout(() => {
      // External checkout test: same tab.
      window.location.href = EXTERNAL_CHECKOUT_URL
    }, REDIRECT_DELAY_MS)
    void navigate
  }

  return (
    <div id="comprar" className="flex scroll-mt-20 flex-col">
      {redirecting && <SecureRedirectOverlay />}
      {mode === 'home' ? (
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

          <Link
            id="comprar-cta"
            to="/personalizar"
            className="mt-6 flex h-14 items-center justify-center rounded-xl bg-cta text-base font-bold uppercase tracking-wide text-white shadow-lg shadow-cta/20 transition-colors hover:bg-cta-hover active:scale-[0.99]"
          >
            Fazer personalização
          </Link>
        </>
      ) : (
        <>
          <h1 className="sr-only">Personalize o seu cooler IcedCar</h1>

          {/* Topo com foto e progresso */}
          <div className="relative -mx-5 -mt-6 overflow-hidden bg-ink md:mx-0 md:mt-0 md:rounded-2xl">
            <img
              src={heroBg.url}
              alt="IcedCar personalizado em formato de caminhonete, aberto e cheio de gelo e bebidas"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/20" />
            <div className="relative flex min-h-56 flex-col justify-end p-5 text-white md:min-h-72 md:p-6">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-cta px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">
                <Sparkles className="size-3.5" aria-hidden="true" /> Feito sob medida
              </span>
              <p className="mt-2 text-2xl font-extrabold leading-tight tracking-tight">Monte o seu IcedCar</p>
              <p className="mt-1 text-sm text-white/80">Seu carro, sua cor e seu nome na placa.</p>
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
              <span className="text-ink">
                {doneCount === 4 ? 'Tudo pronto!' : `Passo ${Math.min(doneCount + 1, 4)} de 4`}
              </span>
              <span className="text-neutral-500">{Math.round((doneCount / 4) * 100)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-neutral-100">
              <div
                className="h-full rounded-full bg-cta transition-all duration-500"
                style={{ width: `${(doneCount / 4) * 100}%` }}
              />
            </div>
          </div>

          <div id="personalizar" className="mt-5 flex scroll-mt-24 flex-col gap-4">
            <StepCard n={1} done={carDone} title={manual ? 'Informe seu carro' : 'Qual é o seu carro?'}>
              {!manual ? (
                <CarPicker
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
                      <input
                        id="custom-brand"
                        value={custom.brand}
                        onChange={(e) => setCustom((c) => ({ ...c, brand: e.target.value }))}
                        placeholder="Ex.: Jeep"
                        autoComplete="off"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label htmlFor="custom-model" className="mb-1 block text-xs text-neutral-500">Modelo</label>
                      <input
                        id="custom-model"
                        value={custom.model}
                        onChange={(e) => setCustom((c) => ({ ...c, model: e.target.value }))}
                        placeholder="Ex.: Compass"
                        autoComplete="off"
                        className={inputCls}
                      />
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
                  setManual((v) => !v)
                  setCar({ brand: null, model: null, year: '' })
                  setCustom({ brand: '', model: '', year: '' })
                }}
                className="mt-3 text-left text-xs font-medium text-cta underline underline-offset-2"
              >
                {manual ? 'Voltar para a lista de modelos' : 'Não encontrou seu carro? Digite aqui'}
              </button>
            </StepCard>

            <StepCard n={2} done={!!carView} title="Qual parte do carro?">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { v: 'Frontal', d: 'Faróis e grade' },
                  { v: 'Traseira', d: 'Lanternas e placa' },
                ].map((o) => {
                  const selected = carView === o.v
                  return (
                    <button
                      key={o.v}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setCarView(o.v)
                        if (error) setError(null)
                      }}
                      className={cn(
                        'relative flex flex-col items-start rounded-xl border-2 p-4 text-left transition-all',
                        selected ? 'border-cta bg-cta/5 shadow-md shadow-cta/10' : 'border-neutral-200 bg-white hover:border-neutral-400',
                      )}
                    >
                      {selected && (
                        <span className="absolute right-2.5 top-2.5 flex size-5 items-center justify-center rounded-full bg-cta text-white">
                          <Check className="size-3" strokeWidth={3} />
                        </span>
                      )}
                      <span className={cn('text-base font-bold', selected ? 'text-cta' : 'text-ink')}>{o.v}</span>
                      <span className="mt-0.5 text-xs text-neutral-500">{o.d}</span>
                    </button>
                  )
                })}
              </div>
            </StepCard>

            <StepCard n={3} done={!!color} title="Qual a cor dele?" aside={color}>
              <div className="grid grid-cols-4 gap-x-2 gap-y-3">
                {carColors.map((c) => {
                  const selected = color === c.name
                  return (
                    <button
                      key={c.name}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setColor(c.name)
                        if (error) setError(null)
                      }}
                      className="flex flex-col items-center gap-1.5 text-xs"
                    >
                      <span
                        className={cn(
                          'flex size-12 items-center justify-center rounded-full border border-neutral-300 shadow-inner transition-transform',
                          selected ? 'scale-110 ring-[3px] ring-cta ring-offset-2' : 'hover:scale-105',
                        )}
                        style={{ backgroundColor: c.hex }}
                        aria-hidden="true"
                      >
                        {selected && (
                          <Check
                            className={cn('size-5', ['Branco', 'Prata', 'Bege'].includes(c.name) ? 'text-ink' : 'text-white')}
                            strokeWidth={3}
                          />
                        )}
                      </span>
                      <span className={cn(selected ? 'font-bold text-cta' : 'font-medium text-ink')}>{c.name}</span>
                    </button>
                  )
                })}
              </div>
            </StepCard>

            <StepCard n={4} done={!!plateName.trim()} title="Nome na placa" aside="opcional">
              <input
                id="plate-name"
                value={plateName}
                maxLength={7}
                onChange={(e) => setPlateName(e.target.value.replace(/[^a-zA-Z0-9À-ú ]/g, ''))}
                placeholder="Digite até 7 letras"
                className="h-12 w-full rounded-lg border border-neutral-200 bg-white px-3 text-center text-base font-bold tracking-[0.25em] text-ink uppercase placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-neutral-400 focus:border-cta focus:outline-none"
              />
              <p className="mt-1 text-right text-[11px] text-neutral-400">{plateName.length}/7</p>
              <div className="mx-auto mt-2 w-full max-w-[260px]">
                <PlatePreview text={plateName} />
              </div>
            </StepCard>
          </div>

          {/* Resumo */}
          <div className="mt-5 rounded-2xl bg-ink p-5 text-white">
            <p className="text-xs font-bold uppercase tracking-wider text-white/60">Seu IcedCar</p>
            <ul className="mt-3 space-y-2 text-sm">
              {[
                ['Carro', carLabel],
                ['Parte', carView],
                ['Cor', color],
                ['Placa', plateName.trim().toUpperCase()],
              ].map(([k, v]) => (
                <li key={k} className="flex items-center justify-between gap-3">
                  <span className="text-white/60">{k}</span>
                  <span className={cn('truncate text-right font-semibold', !v && 'font-normal text-white/40')}>
                    {v || '—'}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-end justify-between border-t border-white/15 pt-4">
              <div>
                <span className="text-xs text-white/50 line-through">{formatBRL(COMPARE_AT)}</span>
                <p className="text-2xl font-extrabold leading-none">{formatBRL(PRICE)}</p>
              </div>
              <span className="flex items-center gap-1 rounded-full bg-success px-2.5 py-1 text-[11px] font-bold uppercase">
                <Truck className="size-3.5" aria-hidden="true" /> Frete grátis
              </span>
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
            disabled={redirecting}
            aria-busy={redirecting}
            onClick={() => handleAdd(true)}
            className="mt-5 flex h-14 items-center justify-center gap-2 rounded-xl bg-cta text-base font-bold uppercase tracking-wide text-white shadow-lg shadow-cta/25 transition-colors hover:bg-cta-hover active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
          >
            Comprar agora <ArrowRight className="size-5" aria-hidden="true" />
          </button>
          <ul className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] text-neutral-500">
            {[
              { icon: Lock, label: 'Compra segura' },
              { icon: ShieldCheck, label: 'Garantia de 2 anos' },
              { icon: RotateCcw, label: '7 dias para troca' },
            ].map((t) => (
              <li key={t.label} className="flex flex-col items-center gap-1">
                <t.icon className="size-4 text-neutral-400" aria-hidden="true" />
                {t.label}
              </li>
            ))}
          </ul>

          <div className="mt-7">
            <p className="text-center text-lg font-extrabold tracking-tight text-ink">
              +600 pessoas confiaram na IcedCar
            </p>
            <img
              src={socialProof.url}
              alt="Clientes da IcedCar ao lado dos seus coolers personalizados"
              loading="lazy"
              className="mt-3 w-full rounded-xl border border-neutral-200"
            />
          </div>
        </>
      )}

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
