import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Gift, MessageCircle, ShieldCheck, ShoppingBag, Truck, Video } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { type CarPage } from '@/lib/car-pages'
import { usePricing } from '@/lib/pricing'
import { openCheckout } from '@/lib/checkout'
import { productParams, trackEvent } from '@/lib/meta-pixel'
import { cn } from '@/lib/utils'
import { formatBRL, useCart } from './cart-context'

const COLORS = [
  { name: 'Branco', token: 'bg-car-white' }, { name: 'Preto', token: 'bg-car-black' },
  { name: 'Prata', token: 'bg-car-silver' }, { name: 'Cinza', token: 'bg-car-gray' },
  { name: 'Vermelho', token: 'bg-car-red' }, { name: 'Azul', token: 'bg-car-blue' },
  { name: 'Verde', token: 'bg-car-green' }, { name: 'Bege', token: 'bg-car-beige' },
]
const inputClass = 'h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base text-foreground placeholder:text-muted-foreground focus:border-cta focus:outline-none focus:ring-1 focus:ring-cta'

export function ModelProductPurchase({ car }: { car: CarPage }) {
  const [year, setYear] = useState('')
  const [version, setVersion] = useState('')
  const [view, setView] = useState('')
  const [color, setColor] = useState('')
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
    let message = ''
    if (year.length !== 4) message = 'Informe o ano do seu veículo com 4 números.'
    else if (!view) message = 'Escolha a parte frontal ou traseira do veículo.'
    else if (!color) message = 'Escolha a cor do veículo.'
    if (message) {
      setError(message)
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setError('')
    setAdding(true)
    const vehicle = [label, version.trim(), year].filter(Boolean).join(' ')
    trackEvent('CustomizeProduct', { content_name: vehicle })
    trackEvent('AddToCart', { ...productParams([{ price: PRICE, quantity: 1 }], PRICE), content_name: `IcedCar personalizado ${label}` })
    addItem({
      title: `IcedCar personalizado ${label}`,
      description: [vehicle, view, `Cor ${color}`].filter(Boolean).join(' · '),
      price: PRICE,
    })
    openCheckout()
  }

  return (
    <div id="comprar" className="min-w-0 scroll-mt-24">
      <div className="border-b border-border pb-5">
        <div className="flex items-baseline gap-2"><span className="text-sm text-muted-foreground line-through">{formatBRL(COMPARE_AT)}</span><span className="text-sm font-semibold text-success">{DISCOUNT_PERCENT}% OFF</span></div>
        <p className="mt-1 text-4xl font-bold text-foreground">{formatBRL(PRICE)}</p>
        <p className="mt-1 text-sm text-muted-foreground">Pagamento via Pix</p>
        <p className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 text-sm font-semibold text-success"><Truck className="size-4 shrink-0" /><span>Opção de frete grátis para todo o Brasil</span></p>
      </div>
      <form ref={formRef} id="model-purchase-form" onSubmit={buy} noValidate className="min-w-0 space-y-5 pt-5">
        <div>
          <h2 className="text-base font-bold">Personalize seu produto</h2>
          <p className="mt-1 text-sm text-muted-foreground">Veículo: <strong className="text-foreground">{label}</strong></p>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-3">
            <div className="min-w-0"><label htmlFor="model-year" className="mb-1.5 block text-xs font-medium">Ano do veículo <span className="text-cta">*</span></label><input id="model-year" value={year} onChange={(event) => { setYear(event.target.value.replace(/\D/g, '').slice(0, 4)); setError('') }} placeholder="Ex.: 2022" inputMode="numeric" maxLength={4} required className={inputClass} /></div>
            <div className="min-w-0"><label htmlFor="model-version" className="mb-1.5 block text-xs font-medium">Versão <span className="text-muted-foreground">(opcional)</span></label><input id="model-version" value={version} onChange={(event) => setVersion(event.target.value)} placeholder="Ex.: SRX, Sport…" maxLength={60} className={inputClass} /></div>
          </div>
        </div>
        <fieldset className="min-w-0"><legend className="mb-2 text-sm font-semibold">Parte do veículo <span className="text-cta">*</span></legend><div className="grid grid-cols-2 gap-2">{['Frontal', 'Traseira'].map((option) => <Button key={option} type="button" variant="outline" aria-pressed={view === option} onClick={() => { setView(option); setError('') }} className={cn('h-11 min-w-0', view === option && 'border-cta bg-cta/5 text-cta')}>{view === option && <Check className="size-4" />}{option}</Button>)}</div></fieldset>
        <fieldset className="min-w-0"><legend className="mb-3 text-sm font-semibold">Cor do veículo <span className="text-cta">*</span>{color && <span className="ml-2 font-normal text-muted-foreground">{color}</span>}</legend><div className="grid grid-cols-4 gap-x-2 gap-y-3 sm:grid-cols-8 lg:grid-cols-4">{COLORS.map((option) => <Button key={option.name} type="button" variant="ghost" aria-label={`Cor ${option.name}`} aria-pressed={color === option.name} onClick={() => { setColor(option.name); setError('') }} className="h-16 min-w-0 flex-col gap-2 px-0 py-1 text-[11px]"><span className={cn('size-9 shrink-0 rounded-full border border-border', option.token, color === option.name && 'ring-2 ring-cta ring-offset-2 ring-offset-background')} /><span className={cn(color === option.name && 'font-bold text-cta')}>{option.name}</span></Button>)}</div></fieldset>
        <p className="flex items-start gap-2 rounded-lg border border-success/30 bg-success/5 p-3 text-sm text-foreground"><Gift className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" /><span><strong>A PLACA É BRINDE!</strong> Você escolhe o nome que vai nela no checkout, antes de pagar.</span></p>
        <p className="flex items-start gap-2 rounded-lg border border-success/30 bg-success/5 p-3 text-sm text-foreground"><Video className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" /><span>Após a confirmação da sua compra você acompanha o processo de montagem do seu cooler através do WhatsApp seja por envio de vídeos ou vídeo chamada. O produto só é despachado após confirmação de que ele está personalizado da forma como o cliente gostaria.</span></p>
        <p className="flex items-start gap-2 rounded-lg border border-success/30 bg-success/5 p-3 text-sm text-foreground"><MessageCircle className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" /><span>A Prévia do seu produto é enviada para o WhatsApp da compra após o pagamento ser confirmado. Você recebe o projeto inteiro antes de autorizar a personalização.</span></p>
        {error && <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={adding} className="h-12 w-full gap-2 bg-cta text-base font-bold text-primary-foreground hover:bg-cta-hover"><ShoppingBag className="size-5" />{adding ? 'Adicionando…' : 'Comprar agora'}<ArrowRight className="size-4" /></Button>
        <p className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0" /><span>Compra segura · Vendido e enviado por IcedCar</span></p>
        <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 border-t border-border bg-background px-4 py-3 lg:hidden">
          <div className="min-w-0"><span className="block text-[10px] text-muted-foreground">Seu IcedCar</span><strong className="text-xl">{formatBRL(PRICE)}</strong></div>
          <Button type="submit" disabled={adding} className="h-11 min-w-0 bg-cta text-sm font-bold text-primary-foreground hover:bg-cta-hover">{adding ? 'Abrindo…' : 'Comprar agora'}<ArrowRight /></Button>
        </div>
      </form>
    </div>
  )
}