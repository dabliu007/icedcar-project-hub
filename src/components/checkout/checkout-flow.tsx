'use client'

import { useNavigate } from '@tanstack/react-router'
import { totalDiscount } from '@/lib/pricing'
import { couponRate } from '@/lib/coupons'
import Image from '@/lib/shims/image'
import Link from '@/lib/shims/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { productParams, setUserData, trackCustomEvent, trackEvent } from '@/lib/meta-pixel'
import { ChevronDown, Headphones, LockKeyhole, ShieldCheck, ShoppingBag, Star, Truck, BadgeCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getTracking } from '@/lib/utm'
import { formatBRL, useCart } from '@/components/store/cart-context'
import {
  CHECKOUT_STEPS,
  EMPTY_CUSTOMER,
  type CustomerInfo,
  type PaymentMethod,
} from '@/lib/checkout'
import { OrderSummary } from './order-summary'
import { StepDelivery, StepIdentification } from './step-information'
import { StepShipping } from './step-shipping'
import { StepPayment } from './step-payment'
import { UnboxingCarousel } from './unboxing-carousel'
import { formatEta } from '@/lib/shipping'
import { trackGoogleAdsPurchase } from '@/components/google-ads-tag'
import { PixPayment, type PixCharge } from './pix-payment'
import { ORDER_BUMPS, type OrderBumpId } from '@/lib/order-bumps'
import { ORDER_BUMP_IMAGES } from './order-bumps'

const STEP_LABELS = ['Identificação', 'Entrega', 'Pagamento']

export function CheckoutFlow() {
  const { items, subtotal, shipping, extraDays, setShipping, setCep, clear, addItem, removeItem } = useCart()
  const navigate = useNavigate()
  const [info, setInfo] = useState<CustomerInfo>(EMPTY_CUSTOMER)
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [pixCharge, setPixCharge] = useState<PixCharge | null>(null)
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState<string | null>(null)
  // Desconto de 5% no Pix só depois de o cliente tentar pagar no cartão.
  const [cardAttempted, setCardAttempted] = useState(false)
  const [coupon, setCoupon] = useState<string | null>(null)
  const rate = couponRate(coupon)

  const pixelItems = () => items.map(({ price, quantity }) => ({ price, quantity }))

  const toggleBump = (id: OrderBumpId) => {
    const existing = items.find((item) => item.productId === id)
    if (existing) {
      removeItem(existing.id)
      return
    }
    const product = ORDER_BUMPS.find((bump) => bump.id === id)
    if (!product) return
    const cooler = items.find((item) => !item.productId)
    addItem({
      productId: product.id,
      title: product.title,
      price: product.price,
      description: cooler?.description ?? '',
      image: ORDER_BUMP_IMAGES[id],
    })
  }

  const initiatedRef = useRef(false)
  useEffect(() => {
    if (initiatedRef.current || items.length === 0) return
    initiatedRef.current = true
    trackEvent('InitiateCheckout', productParams(pixelItems(), subtotal))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length])

  const confirmOrder = (number: string, method: PaymentMethod) => {
    if (method === 'pix') {
      trackEvent(
        'Purchase',
        { ...productParams(pixelItems(), subtotal + shipping.price), order_id: number, payment_method: method },
        number,
      )
      trackGoogleAdsPurchase(pixCharge?.amount ?? subtotal + shipping.price, number)
    }
    setConfirmed(true)
    setPixCharge(null)
    clear()
    void navigate({
      to: '/obrigado',
      search: {
        pedido: number,
        nome: info.name,
        email: info.email,
        valor: (pixCharge?.amount ?? subtotal + shipping.price).toFixed(2),
        entrega: formatEta(shipping, extraDays),
      },
    })
  }

  const handlePixPaid = useCallback(() => {
    if (pixCharge) confirmOrder(pixCharge.orderRef, 'pix')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pixCharge])

  const [plates, setPlates] = useState<Record<string, string>>({})

  const handlePay = async (method: PaymentMethod) => {
    trackEvent('AddPaymentInfo', {
      ...productParams(pixelItems(), subtotal + shipping.price),
      payment_method: method,
    })
    if (method === 'card') {
      confirmOrder(`IC${Math.floor(100000 + Math.random() * 900000)}`, method)
      return
    }

    setPayError(null)
    setPaying(true)
    try {
      const response = await fetch('/api/pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          info,
          shippingId: shipping.id,
          cardAttempted,
          coupon,
          tracking: getTracking(),
          items: items.map(({ id, title, description, price, quantity, productId }) => ({
            productId,
            title: `${title} – ${description}${!productId && plates[id]?.trim() ? ` • Placa (brinde): ${plates[id].trim().toUpperCase()}` : ''}`,
            price,
            quantity,
          })),
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error ?? 'Não foi possível gerar o Pix.')
      setPixCharge(data as PixCharge)
      trackCustomEvent('PixGerado', productParams(pixelItems(), subtotal + shipping.price))
      window.scrollTo({ top: 0 })
    } catch (error) {
      setPayError(error instanceof Error ? error.message : 'Não foi possível gerar o Pix.')
    } finally {
      setPaying(false)
    }
  }

  const displayTotal = subtotal - totalDiscount(subtotal, cardAttempted, rate) + shipping.price

  const goToStep = (next: 1 | 2 | 3) => {
    setStep(next)
    window.scrollTo({ top: 0 })
  }

  const submitIdentification = () => goToStep(2)

  const submitDelivery = () => {
    setCep(info.cep)
    setUserData({ email: info.email, phone: info.phone, name: info.name, cep: info.cep, city: info.city, state: info.state })
    trackEvent('Lead', { value: Number(subtotal.toFixed(2)), currency: 'BRL' })
    trackCustomEvent('AddShippingInfo', { ...productParams(pixelItems(), subtotal + shipping.price), shipping_tier: shipping.name })
    goToStep(3)
  }

  const submitCheckout = () => handlePay('pix')

  return (
    <div className="checkout-theme min-h-dvh bg-checkout-page text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-checkout-header">
        <div className="mx-auto flex h-14 max-w-xl items-center justify-between gap-3 px-4">
          <Link href="/" aria-label="IcedCar - voltar para a loja" className="shrink-0">
            <Image src="/brand/icedcar-logo.svg" alt="IcedCar" width={104} height={34} priority />
          </Link>
          <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <LockKeyhole className="size-4 shrink-0" aria-hidden="true" /> Compra segura
          </span>
        </div>
      </header>
      {confirmed ? null : pixCharge ? (
        <div className="mx-auto w-full max-w-lg px-5 py-10">
          <PixPayment charge={pixCharge} onPaid={handlePixPaid} />
        </div>
      ) : items.length === 0 ? (
        <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-5 py-20 text-center">
          <ShoppingBag className="size-9 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">Seu carrinho está vazio.</p>
          <Link href="/#comprar" className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">
            Montar meu IcedCar
          </Link>
        </div>
      ) : (
        <>
          <div className="mx-auto flex max-w-xl flex-col gap-3 px-4 py-4">
            <ol aria-label="Etapas do checkout" className="relative grid grid-cols-3 px-2">
              <span aria-hidden="true" className="absolute left-[16.6%] right-[16.6%] top-4 h-0.5 bg-border" />
              <span
                aria-hidden="true"
                className="absolute left-[16.6%] top-4 h-0.5 bg-primary transition-all"
                style={{ width: `${(step - 1) * 33.3}%` }}
              />
              {CHECKOUT_STEPS.map((s, i) => {
                const n = (i + 1) as 1 | 2 | 3
                const done = n <= step
                return (
                  <li key={s.id} className="relative flex flex-col items-center gap-1.5 text-center">
                    <button
                      type="button"
                      disabled={n >= step}
                      onClick={() => goToStep(n)}
                      aria-label={n < step ? `Voltar para ${STEP_LABELS[i]}` : undefined}
                      className={cn(
                        'flex size-8 items-center justify-center rounded-full border-2 text-sm font-bold',
                        done ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-checkout-page text-muted-foreground',
                      )}
                    >
                      {n}
                    </button>
                    <span className={cn('text-[11px]', n === step ? 'font-semibold text-foreground' : 'text-muted-foreground')}>{STEP_LABELS[i]}</span>
                  </li>
                )
              })}
            </ol>

            <section aria-label="Resumo do pedido" className="rounded-xl border border-border bg-card">
              <button
                type="button"
                onClick={() => setSummaryOpen((o) => !o)}
                aria-expanded={summaryOpen}
                aria-controls="order-summary"
                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
              >
                <span className="text-sm font-semibold text-foreground">
                  Seu pedido ({items.reduce((n, it) => n + it.quantity, 0)})
                </span>
                <span className="flex items-center gap-2">
                  {!summaryOpen && <span className="text-sm font-bold">{formatBRL(displayTotal)}</span>}
                  <ChevronDown className={cn('size-4 transition-transform', summaryOpen && 'rotate-180')} aria-hidden="true" />
                </span>
              </button>
              {summaryOpen && (
                <div id="order-summary" className="border-t border-border p-4">
                  <OrderSummary compact items={items} subtotal={subtotal} shipping={shipping} cardAttempted={cardAttempted} coupon={coupon} />
                </div>
              )}
            </section>

            {step === 1 && (
              <>
                <StepIdentification info={info} onChange={setInfo} onValid={submitIdentification} />
                <UnboxingCarousel />
              </>
            )}
            {step === 2 && (
              <StepDelivery
                info={info}
                onChange={setInfo}
                onValid={submitDelivery}
                onBack={() => goToStep(1)}
                shipping={<StepShipping selectedId={shipping.id} extraDays={extraDays} onSelect={setShipping} />}
              />
            )}
            {step === 3 && (
              <StepPayment
                info={info}
                onChange={setInfo}
                total={displayTotal}
                plates={items.filter((item) => !item.productId).map((item, n, all) => ({ id: item.id, label: all.length > 1 ? `Cooler ${n + 1}: ${item.description.split(' • ')[0]}` : item.description.split(' • ')[0], value: plates[item.id] ?? '' }))}
                onPlateChange={(id, value) => setPlates((prev) => ({ ...prev, [id]: value }))}
                selectedBumps={items.flatMap((item) => item.productId ? [item.productId] : [])}
                onToggleBump={toggleBump}
                coupon={coupon}
                onCouponChange={setCoupon}
                onCardAttempted={() => setCardAttempted(true)}
                onSubmit={submitCheckout}
                onBack={() => goToStep(2)}
                loading={paying}
                error={payError}
              />
            )}

            <TrustCard />
          </div>
        </>
      )}
      <footer className="border-t border-border bg-card px-4 py-5 text-center text-xs text-muted-foreground">
        <p>IcedCar · Aparecida de Goiânia (GO)</p>
        <p className="mt-1">
          <Link href="/politicas/reembolso" className="underline underline-offset-2">Trocas</Link>{' · '}
          <Link href="/politicas/entrega" className="underline underline-offset-2">Entrega</Link>{' · '}
          <Link href="/politicas/privacidade" className="underline underline-offset-2">Privacidade</Link>
        </p>
      </footer>
    </div>
  )
}

function TrustCard() {
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 py-2 text-xs text-muted-foreground">
      <span className="flex items-center gap-1"><ShieldCheck className="size-3.5" aria-hidden="true" /> Pagamento seguro</span>
      <span className="flex items-center gap-1"><Truck className="size-3.5" aria-hidden="true" /> Entrega com rastreio</span>
      <span className="flex items-center gap-1"><BadgeCheck className="size-3.5" aria-hidden="true" /> 7 dias para troca</span>
    </p>
  )
}
