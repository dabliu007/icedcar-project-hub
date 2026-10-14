'use client'

import { pixDiscount } from '@/lib/pricing'
import Image from '@/lib/shims/image'
import Link from '@/lib/shims/link'
import { useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { productParams, setUserData, trackCustomEvent, trackEvent } from '@/lib/meta-pixel'
import { ChevronDown, ChevronRight, LockKeyhole, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatBRL, useCart } from '@/components/store/cart-context'
import {
  CHECKOUT_STEPS,
  EMPTY_CUSTOMER,
  formatAddress,
  type CheckoutStep,
  type CustomerInfo,
  type PaymentMethod,
} from '@/lib/checkout'
import { formatEta } from '@/lib/shipping'
import { OrderSummary } from './order-summary'
import { ReviewBox } from './review-box'
import { StepInformation } from './step-information'
import { StepShipping } from './step-shipping'
import { StepPayment } from './step-payment'
import { OrderConfirmed, type ConfirmedOrder } from './order-confirmed'
import { PixPayment, type PixCharge } from './pix-payment'
import { CheckoutFooter } from './checkout-footer'

export function CheckoutFlow() {
  const navigate = useNavigate()
  const { items, subtotal, shipping, extraDays, setShipping, setCep, setOpen, clear } = useCart()
  const [step, setStep] = useState<CheckoutStep>('informacoes')
  const [info, setInfo] = useState<CustomerInfo>(EMPTY_CUSTOMER)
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

  const goTo = (next: CheckoutStep) => {
    setStep(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const backToCart = () => {
    navigate({ to: '/' })
    setOpen(true)
  }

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

  const summaryShipping = step === 'informacoes' ? null : shipping
  const displayTotal = subtotal - pixDiscount(subtotal, cardAttempted) + (summaryShipping?.price ?? 0)
  const currentIndex = CHECKOUT_STEPS.findIndex((s) => s.id === step)

  return (
    <div className="checkout-theme min-h-dvh bg-checkout-page text-foreground">
      <header className="bg-checkout-header">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-5 lg:px-8">
          <Link href="/" aria-label="IcedCar - voltar para a loja">
            <Image src="/brand/icedcar-logo.svg" alt="IcedCar" width={112} height={37} priority />
          </Link>
          <span className="flex items-center gap-2 text-xs text-foreground sm:text-sm">
            <LockKeyhole className="size-4" aria-hidden="true" />
            Compra 100% segura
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
          <ShoppingBag className="size-9 text-neutral-300" aria-hidden="true" />
          <p className="text-sm text-neutral-500">Seu carrinho está vazio.</p>
          <Link href="/personalizar" className="rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white">
            Montar meu IcedCar
          </Link>
        </div>
      ) : (
        <>
          <div className="border-b border-border bg-checkout-sidebar lg:hidden">
            <Button
              variant="ghost"
              type="button"
              onClick={() => setSummaryOpen((o) => !o)}
              aria-expanded={summaryOpen}
              aria-controls="mobile-summary"
              className="mx-auto flex h-auto w-full max-w-xl items-center justify-between gap-2 whitespace-normal rounded-none px-5 py-4 text-left"
            >
              <span className="flex items-center gap-2 text-xs text-primary sm:text-sm">
                <ShoppingBag className="size-4" aria-hidden="true" />
                {summaryOpen ? 'Ocultar' : 'Mostrar'} resumo do pedido
                <ChevronDown className={cn('size-4 transition-transform', summaryOpen && 'rotate-180')} aria-hidden="true" />
              </span>
              <span className="shrink-0 text-base font-semibold text-foreground">{formatBRL(displayTotal)}</span>
            </Button>
            {summaryOpen && (
              <div id="mobile-summary" className="mx-auto max-w-xl border-t border-neutral-200 px-5 py-5">
                <OrderSummary items={items} subtotal={subtotal} shipping={summaryShipping} cardAttempted={cardAttempted} />
              </div>
            )}
          </div>

          <div className="mx-auto flex min-h-[calc(100dvh-68px)] max-w-6xl flex-col lg:flex-row">
            <main className="w-full px-5 py-7 lg:w-[65%] lg:px-8 lg:py-10 lg:pr-12">
              <div className="mx-auto flex max-w-xl flex-col gap-6">
                <nav aria-label="Etapas do checkout">
                  <ol className="flex flex-wrap items-center gap-1.5 text-xs">
                    <li>
                      <Button variant="link" type="button" onClick={backToCart} className="h-auto p-0 text-xs font-normal text-primary hover:no-underline">
                        Carrinho
                      </Button>
                    </li>
                    {CHECKOUT_STEPS.map((s, index) => (
                      <li key={s.id} className="flex items-center gap-1.5">
                        <ChevronRight className="size-3.5 text-neutral-400" aria-hidden="true" />
                        {index < currentIndex ? (
                          <Button
                            variant="link"
                            type="button"
                            onClick={() => goTo(s.id)}
                            className="h-auto p-0 text-xs font-normal text-primary hover:no-underline"
                          >
                            {s.label}
                          </Button>
                        ) : (
                          <span
                            aria-current={index === currentIndex ? 'step' : undefined}
                            className={index === currentIndex ? 'font-semibold text-foreground' : 'text-neutral-400'}
                          >
                            {s.label}
                          </span>
                        )}
                      </li>
                    ))}
                  </ol>
                </nav>

                <h1 className="text-2xl font-semibold leading-tight">
                  {step === 'informacoes' ? 'Adicione seus dados e endereço' : step === 'envio' ? 'Escolha quando seu IcedCar chegará' : 'Detalhes do pagamento'}
                </h1>

                {step !== 'informacoes' && (
                  <ReviewBox
                    rows={[
                      { label: 'Contato', value: info.email, onEdit: () => goTo('informacoes') },
                      { label: 'Entregar em', value: formatAddress(info), onEdit: () => goTo('informacoes') },
                      ...(step === 'pagamento'
                        ? [
                            {
                              label: 'Envio',
                              value: `${shipping.name} · ${shipping.price === 0 ? 'Grátis' : formatBRL(shipping.price)} · ${formatEta(shipping, extraDays)}`,
                              onEdit: () => goTo('envio'),
                            },
                          ]
                        : []),
                    ]}
                  />
                )}

                {step === 'informacoes' && (
                  <StepInformation
                    info={info}
                    onChange={setInfo}
                    onBack={backToCart}
                    onNext={() => {
                      setCep(info.cep)
                      setUserData({
                        email: info.email,
                        phone: info.phone,
                        name: info.name,
                        cep: info.cep,
                        city: info.city,
                        state: info.state,
                      })
                      trackEvent('Lead', { value: Number(subtotal.toFixed(2)), currency: 'BRL' })
                      goTo('envio')
                    }}
                  />
                )}
                {step === 'envio' && (
                  <StepShipping
                    selectedId={shipping.id}
                    extraDays={extraDays}
                    onSelect={setShipping}
                    onBack={() => goTo('informacoes')}
                    onNext={() => {
                      trackCustomEvent('AddShippingInfo', {
                        ...productParams(pixelItems(), subtotal + shipping.price),
                        shipping_tier: shipping.name,
                      })
                      goTo('pagamento')
                    }}
                  />
                )}
                {step === 'pagamento' && (
                  <StepPayment
                    total={displayTotal}
                    onBack={() => goTo('envio')}
                    onSubmit={handlePay}
                    onCardAttempted={() => setCardAttempted(true)}
                    loading={paying}
                    error={payError}
                  />
                )}
              </div>
            </main>

            <aside aria-label="Resumo do pedido" className="hidden bg-checkout-sidebar lg:block lg:w-[35%] lg:px-8 lg:py-12">
              <div className="sticky top-10">
                <OrderSummary items={items} subtotal={subtotal} shipping={summaryShipping} cardAttempted={cardAttempted} />
              </div>
            </aside>
          </div>
        </>
      )}
      <CheckoutFooter />
    </div>
  )
}
