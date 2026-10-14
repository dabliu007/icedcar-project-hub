'use client'

import { pixDiscount } from '@/lib/pricing'
import Image from '@/lib/shims/image'
import Link from '@/lib/shims/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { productParams, setUserData, trackCustomEvent, trackEvent } from '@/lib/meta-pixel'
import { ChevronDown, LockKeyhole, ShoppingBag } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatBRL, useCart } from '@/components/store/cart-context'
import {
  CHECKOUT_STEPS,
  EMPTY_CUSTOMER,
  type CustomerInfo,
  type PaymentMethod,
} from '@/lib/checkout'
import { OrderSummary } from './order-summary'
import { ContinueButton, StepDelivery, StepIdentification } from './step-information'
import { StepShipping } from './step-shipping'
import { StepPayment, SubmitButton } from './step-payment'
import { OrderConfirmed, type ConfirmedOrder } from './order-confirmed'
import { PixPayment, type PixCharge } from './pix-payment'
import { CheckoutFooter } from './checkout-footer'

const STEP_LABELS = ['Identificação', 'Entrega', 'Pagamento']

export function CheckoutFlow() {
  const { items, subtotal, shipping, extraDays, setShipping, setCep, clear } = useCart()
  const [info, setInfo] = useState<CustomerInfo>(EMPTY_CUSTOMER)
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [order, setOrder] = useState<ConfirmedOrder | null>(null)
  const [pixCharge, setPixCharge] = useState<PixCharge | null>(null)
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState<string | null>(null)
  // Desconto de 5% no Pix só depois de o cliente tentar pagar no cartão.
  const [cardAttempted, setCardAttempted] = useState(false)

  const pixelItems = () => items.map(({ price, quantity }) => ({ price, quantity }))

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
    }
    setOrder({ number, method, info, items, subtotal, shipping, extraDays })
    setPixCharge(null)
    clear()
    window.scrollTo({ top: 0 })
  }

  const handlePixPaid = useCallback(() => {
    if (pixCharge) confirmOrder(pixCharge.orderRef, 'pix')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pixCharge])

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
          items: items.map(({ title, description, price, quantity }) => ({
            title: `${title} – ${description}`,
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

  const displayTotal = subtotal - pixDiscount(subtotal, cardAttempted) + shipping.price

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

  const stepSubtitle: Record<1 | 2 | 3, string> = {
    1: 'Preencha seus dados para continuar.',
    2: 'Escolha o endereço e o frete.',
    3: 'Escolha a forma de pagamento.',
  }

  return (
    <div className="checkout-theme min-h-dvh bg-checkout-page pb-24 text-foreground sm:pb-0">
      <header className="sticky top-0 z-30 border-b border-border bg-checkout-header">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 lg:px-8">
          <Link href="/" aria-label="IcedCar - voltar para a loja" className="shrink-0">
            <Image src="/brand/icedcar-logo.svg" alt="IcedCar" width={120} height={40} priority />
          </Link>
          <ol aria-label="Etapas do checkout" className="hidden items-center gap-2 text-sm md:flex">
            {CHECKOUT_STEPS.map((s, i) => (
              <li key={s.id} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true" className="h-px w-8 bg-border" />}
                <button
                  type="button"
                  disabled={i + 1 >= step}
                  onClick={() => goToStep((i + 1) as 1 | 2 | 3)}
                  aria-label={i + 1 < step ? `Voltar para ${STEP_LABELS[i]}` : undefined}
                  className={cn(
                    'flex size-7 items-center justify-center rounded-full border text-xs font-bold',
                    i + 1 <= step ? 'border-primary bg-primary text-primary-foreground' : 'border-foreground/40 text-foreground',
                    i + 1 < step && 'cursor-pointer',
                  )}
                >
                  {i + 1}
                </button>
                <span className={i + 1 === step ? 'font-semibold' : 'text-muted-foreground'}>{STEP_LABELS[i]}</span>
              </li>
            ))}
          </ol>
          <span className="flex items-center gap-2 text-right">
            <LockKeyhole className="size-5 shrink-0" aria-hidden="true" />
            <span className="leading-tight">
              <span className="block text-xs font-semibold sm:text-sm">Ambiente 100% seguro</span>
              <span className="hidden text-xs text-muted-foreground sm:block">Seus dados estão protegidos</span>
            </span>
          </span>
        </div>
      </header>

      {order ? (
        <OrderConfirmed order={order} />
      ) : pixCharge ? (
        <div className="mx-auto w-full max-w-lg px-5 py-10">
          <PixPayment charge={pixCharge} onPaid={handlePixPaid} />
        </div>
      ) : items.length === 0 ? (
        <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-5 py-20 text-center">
          <ShoppingBag className="size-9 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">Seu carrinho está vazio.</p>
          <Link href="/personalizar" className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">
            Montar meu IcedCar
          </Link>
        </div>
      ) : (
        <>
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:px-8 lg:py-8">
            <main className="flex min-w-0 flex-col gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-primary md:hidden">Etapa {step} de 3</p>
                <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Finalizar pedido</h1>
                <p className="text-sm text-muted-foreground">{stepSubtitle[step]}</p>
              </div>

              <div className="rounded-xl border border-border bg-card shadow-sm lg:hidden">
                <button
                  type="button"
                  onClick={() => setSummaryOpen((o) => !o)}
                  aria-expanded={summaryOpen}
                  aria-controls="mobile-summary"
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
                >
                  <span className="flex items-center gap-2 text-sm font-semibold text-primary">
                    <ShoppingBag className="size-4" aria-hidden="true" />
                    {summaryOpen ? 'Ocultar' : 'Ver'} resumo do pedido
                    <ChevronDown className={cn('size-4 transition-transform', summaryOpen && 'rotate-180')} aria-hidden="true" />
                  </span>
                  <span className="shrink-0 text-base font-bold">{formatBRL(displayTotal)}</span>
                </button>
                {summaryOpen && (
                  <div id="mobile-summary" className="border-t border-border p-4">
                    <OrderSummary compact items={items} subtotal={subtotal} shipping={shipping} cardAttempted={cardAttempted} />
                  </div>
                )}
              </div>

              {step > 1 && (
                <button
                  type="button"
                  onClick={() => goToStep((step - 1) as 1 | 2)}
                  className="flex items-center gap-1 self-start text-sm font-semibold text-primary"
                >
                  ← Voltar para {step === 2 ? 'identificação' : 'entrega'}
                </button>
              )}

              {step === 1 && <StepIdentification info={info} onChange={setInfo} onValid={submitIdentification} />}
              {step === 2 && (
                <StepDelivery
                  info={info}
                  onChange={setInfo}
                  onValid={submitDelivery}
                  shipping={<StepShipping selectedId={shipping.id} extraDays={extraDays} onSelect={setShipping} />}
                />
              )}
              {step === 3 && (
                <StepPayment
                  total={displayTotal}
                  onCardAttempted={() => setCardAttempted(true)}
                  onSubmit={submitCheckout}
                  loading={paying}
                  error={payError}
                />
              )}
            </main>

            <aside aria-label="Resumo do pedido" className="hidden lg:block">
              <div className="sticky top-24 rounded-xl border border-border bg-card p-5 shadow-sm">
                <OrderSummary items={items} subtotal={subtotal} shipping={shipping} cardAttempted={cardAttempted} />
              </div>
            </aside>
          </div>

          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] sm:hidden">
            {step === 3 ? (
              <SubmitButton total={displayTotal} loading={paying} className="flex" />
            ) : (
              <ContinueButton
                formId={step === 1 ? 'checkout-form-step1' : 'checkout-form-step2'}
                label={step === 1 ? 'Continuar para a entrega' : 'Continuar para o pagamento'}
                className="flex"
              />
            )}
          </div>
        </>
      )}
      <CheckoutFooter />
    </div>
  )
}
