import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Gift, ShieldCheck, ShoppingBag, Truck, Video, CarFront, BadgeCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { type CarPage } from '@/lib/car-pages'
import { kitTotal, usePricing } from '@/lib/pricing'
import { KitSelector, UnitTabs } from './kit-selector'
import { LiquidaNatalNotice } from './liquida-natal'
import { requestCheckout } from '@/lib/checkout'
import { productParams, trackEvent } from '@/lib/meta-pixel'
import { cn } from '@/lib/utils'
import { formatBRL, useCart } from './cart-context'
import { ProductColorNotice } from './product-color-notice'

const inputClass = 'h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base text-foreground placeholder:text-muted-foreground focus:border-cta focus:outline-none focus:ring-1 focus:ring-cta'

type ModelUnit = { year: string; version: string; view: string; color: string }
const emptyModelUnit = (): ModelUnit => ({ year: '', version: '', view: '', color: '' })
function modelUnitError(u: ModelUnit) {
  if (u.year.length !== 4) return 'Informe o ano do seu veículo com 4 números.'
  if (!u.view) return 'Escolha a parte frontal ou traseira do veículo.'
  if (!u.color.trim()) return 'Digite a cor do veículo.'
  return ''
}

export function ModelProductPurchase({ car }: { car: CarPage }) {
  // Uma personalização por unidade do kit; o formulário edita a unidade ativa.
  const [units, setUnits] = useState<ModelUnit[]>([emptyModelUnit()])
  const [active, setActive] = useState(0)
  const { year, version, view, color } = units[active] ?? units[0]
  const patch = (p: Partial<ModelUnit>) => setUnits((prev) => prev.map((x, i) => (i === active ? { ...x, ...p } : x)))
  const setYear = (year: string) => patch({ year })
  const setVersion = (version: string) => patch({ version })
  const setView = (view: string) => patch({ view })
  const setColor = (color: string) => patch({ color })
  function setKit(n: number) {
    setUnits((prev) => Array.from({ length: n }, (_, i) => prev[i] ?? emptyModelUnit()))
    setActive((a) => Math.min(a, n - 1))
    setError('')
  }
  const [error, setError] = useState('')
  const [adding, setAdding] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const label = car.brand === car.name ? car.name : `${car.brand} ${car.name}`
  const { addItem } = useCart()
  const { price: PRICE, compareAt: COMPARE_AT, discount: DISCOUNT_PERCENT } = usePricing()

  useEffect(() => {
    trackEvent('ViewContent', { ...productParams([{ price: PRICE, quantity: 1 }], PRICE), content_name: `IcedCar personalizado ${label}` })
  }, [label])

  function buy(event: React.FormEvent) {
    event.preventDefault()
    if (adding) return
    for (let i = 0; i < units.length; i++) {
      const message = modelUnitError(units[i])
      if (message) {
        setActive(i)
        setError(units.length > 1 ? `Cooler ${i + 1}: ${message}` : message)
        formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        return
      }
    }
    setError('')
    setAdding(true)
    const total = kitTotal(units.length, PRICE)
    trackEvent('CustomizeProduct', { content_name: label })
    trackEvent('AddToCart', { ...productParams([{ price: total / units.length, quantity: units.length }], total), content_name: `IcedCar personalizado ${label}` })
    for (const unit of units) {
      const vehicle = [label, unit.version.trim(), unit.year].filter(Boolean).join(' ')
      addItem({
        title: `IcedCar personalizado ${label}`,
        description: [vehicle, unit.view, `Cor ${unit.color}`].filter(Boolean).join(' · '),
        price: PRICE,
      })
    }
    requestCheckout()
  }

  return (
    <div id="comprar" className="min-w-0 scroll-mt-40">
      <div className="relative overflow-hidden rounded-2xl bg-store-soft p-5 ring-1 ring-black/5">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-[image:var(--gradient-cta)]" />
        <div className="flex items-baseline gap-2"><span className="text-sm text-muted-foreground line-through">{formatBRL(COMPARE_AT)}</span><span className="text-sm font-semibold text-success">{DISCOUNT_PERCENT}% OFF</span></div>
        <p className="mt-1 flex items-baseline gap-2"><strong className="font-display text-[42px] font-extrabold tracking-tight text-foreground">{formatBRL(PRICE)}</strong></p>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><BadgeCheck className="size-4 text-brand" />Vendido e personalizado pela <strong className="text-foreground">IcedCar</strong></p>
        <p className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 text-sm font-semibold text-success"><Truck className="size-4 shrink-0" /><span>Opção de frete grátis para todo o Brasil</span></p>
      </div>
      <form ref={formRef} id="model-purchase-form" onSubmit={buy} noValidate className="min-w-0 space-y-5 pt-5">
        <LiquidaNatalNotice />
        <KitSelector value={units.length} onChange={setKit} />
        <UnitTabs count={units.length} active={active} done={units.map((x) => !modelUnitError(x))} onSelect={(i) => { setActive(i); setError('') }} />
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold"><CarFront className="size-4 text-brand" />Deixe com a cara do seu {car.name}</h2>
          <p className="mt-1 text-xs text-muted-foreground">Ano, vista e cor. A placa é escolhida no pagamento.</p>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-3">
            <div className="min-w-0"><label htmlFor="model-year" className="mb-1.5 block text-xs font-medium">Ano do veículo <span className="text-cta">*</span></label><input id="model-year" value={year} onChange={(event) => { setYear(event.target.value.replace(/\D/g, '').slice(0, 4)); setError('') }} placeholder="Ex.: 2022" inputMode="numeric" maxLength={4} required className={inputClass} /></div>
            <div className="min-w-0"><label htmlFor="model-version" className="mb-1.5 block text-xs font-medium">Versão <span className="text-muted-foreground">(opcional)</span></label><input id="model-version" value={version} onChange={(event) => setVersion(event.target.value)} placeholder="Ex.: SRX, Sport…" maxLength={60} className={inputClass} /></div>
          </div>
        </div>
        <fieldset className="min-w-0"><legend className="mb-2 text-sm font-semibold">Parte do veículo <span className="text-cta">*</span></legend><div className="grid grid-cols-2 gap-2">{['Frontal', 'Traseira'].map((option) => <Button key={option} type="button" variant="outline" aria-pressed={view === option} onClick={() => { setView(option); setError('') }} className={cn('h-11 min-w-0', view === option && 'border-cta bg-cta/5 text-cta')}>{view === option && <Check className="size-4" />}{option}</Button>)}</div></fieldset>
        <div className="min-w-0"><label htmlFor="model-color" className="mb-2 block text-sm font-semibold">Cor do carro <span className="text-cta">*</span></label><input id="model-color" value={color} onChange={(event) => { setColor(event.target.value); setError('') }} onBlur={() => setColor(color.trim())} maxLength={60} required placeholder="Ex.: Branco pérola, cinza grafite, azul metálico" className={inputClass} /></div>
        <ProductColorNotice />
        <p className="flex items-start gap-2 rounded-lg border border-success/30 bg-success/5 p-3 text-sm text-foreground"><Gift className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" /><span><strong>A PLACA É BRINDE!</strong> Uma placa personalizada para cada cooler, sem custo adicional. Escolha seu nome ou apelido na etapa de pagamento.</span></p>
        {error && <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={adding} className="ic-cta h-14 w-full gap-2 rounded-xl text-base font-extrabold uppercase tracking-wide"><ShoppingBag className="size-5" />{adding ? 'Adicionando…' : 'Comprar agora'}<ArrowRight className="size-4" /></Button>
        <p className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0" /><span>Compra segura · Vendido e enviado por IcedCar</span></p>
        <p className="flex items-start gap-2 border-t border-border pt-4 text-xs leading-5 text-muted-foreground"><Video className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" /><span><strong>Acompanhe a montagem pelo WhatsApp.</strong> Após a confirmação do pagamento, nossa equipe combina os detalhes com você e compartilha o andamento da montagem. Enviamos seu cooler somente após sua aprovação.</span></p>
      </form>
    </div>
  )
}