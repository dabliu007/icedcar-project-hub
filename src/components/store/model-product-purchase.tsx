import { useEffect, useRef, useState } from 'react'
import { useNavigate, useRouter } from '@tanstack/react-router'
import { ArrowRight, Check, ShieldCheck, ShoppingBag, Truck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { type CarPage } from '@/lib/car-pages'
import { COMPARE_AT, DISCOUNT_PERCENT, PRICE } from '@/lib/pricing'
import { productParams, trackEvent } from '@/lib/meta-pixel'
import { cn } from '@/lib/utils'
import { formatBRL, useCart } from './cart-context'
import { PlatePreview } from './plate-preview'

const COLORS = [
  { name: 'Branco', token: 'bg-car-white' }, { name: 'Preto', token: 'bg-car-black' },
  { name: 'Prata', token: 'bg-car-silver' }, { name: 'Cinza', token: 'bg-car-gray' },
  { name: 'Vermelho', token: 'bg-car-red' }, { name: 'Azul', token: 'bg-car-blue' },
  { name: 'Verde', token: 'bg-car-green' }, { name: 'Bege', token: 'bg-car-beige' },
]
const inputClass = 'h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base text-foreground placeholder:text-muted-foreground focus:border-cta focus:outline-none focus:ring-1 focus:ring-cta'

export function ModelProductPurchase({ car }: { car: CarPage }) {
  const { addItem } = useCart()
  const navigate = useNavigate()
  const router = useRouter()
  const [year, setYear] = useState('')
  const [version, setVersion] = useState('')
  const [view, setView] = useState('')
  const [color, setColor] = useState('')
  const [plate, setPlate] = useState('')
  const [error, setError] = useState('')
  const [adding, setAdding] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const label = car.brand === car.name ? car.name : `${car.brand} ${car.name}`

  useEffect(() => {
    trackEvent('ViewContent', { ...productParams([{ price: PRICE, quantity: 1 }], PRICE), content_name: `IcedCar personalizado ${label}` })
    void router.preloadRoute({ to: '/checkout' }).catch(() => {})
  }, [label, router])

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
    addItem({
      title: `IcedCar personalizado ${label}`,
      description: [vehicle, `Parte do carro: ${view}`, `Cor: ${color}`, plate.trim() && `Placa: ${plate.trim().toUpperCase()}`].filter(Boolean).join(' • '),
      price: PRICE,
      image: '/media/icedcar-personalizacao.webp',
    })
    trackEvent('CustomizeProduct', { content_name: vehicle })
    trackEvent('AddToCart', { ...productParams([{ price: PRICE, quantity: 1 }], PRICE), content_name: `IcedCar personalizado ${label}` })
    void navigate({ to: '/checkout' }).catch(() => { setAdding(false); setError('Não foi possível abrir o pagamento. Tente novamente.') })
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
        <div className="min-w-0"><label htmlFor="model-plate" className="mb-1.5 block text-sm font-semibold">Nome na placa <span className="font-normal text-muted-foreground">(opcional)</span></label><input id="model-plate" value={plate} onChange={(event) => setPlate(event.target.value.replace(/[^a-zA-Z0-9À-ú ]/g, '').slice(0, 7))} placeholder="Seu nome ou apelido" maxLength={7} className={cn(inputClass, 'uppercase placeholder:normal-case')} /><span className="mt-1.5 block text-right text-xs text-muted-foreground">{plate.length}/7 caracteres</span><div className="mx-auto mt-3 w-full max-w-[260px]"><PlatePreview text={plate} /></div></div>
        {error && <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={adding} className="h-12 w-full gap-2 bg-cta text-base font-bold text-primary-foreground hover:bg-cta-hover"><ShoppingBag className="size-5" />{adding ? 'Abrindo pagamento…' : 'Comprar agora'}<ArrowRight className="size-4" /></Button>
        <p className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0" /><span>Compra segura · Vendido e enviado por IcedCar</span></p>
        <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 border-t border-border bg-background px-4 py-3 lg:hidden">
          <div className="min-w-0"><span className="block text-[10px] text-muted-foreground">Seu IcedCar</span><strong className="text-xl">{formatBRL(PRICE)}</strong></div>
          <Button type="submit" disabled={adding} className="h-11 min-w-0 bg-cta text-sm font-bold text-primary-foreground hover:bg-cta-hover">{adding ? 'Abrindo…' : 'Comprar agora'}<ArrowRight /></Button>
        </div>
      </form>
    </div>
  )
}