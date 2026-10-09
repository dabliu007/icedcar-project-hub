'use client'

import Image from '@/lib/shims/image'
import Link from '@/lib/shims/link'
import { useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { productParams, setUserData, trackCustomEvent, trackEvent } from '@/lib/meta-pixel'
import { ChevronDown, ChevronRight, ShoppingBag } from 'lucide-react'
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
  const displayTotal = subtotal + (summaryShipping?.price ?? 0)
  const currentIndex = CHECKOUT_STEPS.findIndex((s) => s.id === step)

  return (
    <div className="min-h-dvh bg-white lg:bg-[linear-gradient(to_right,white_55%,#fafafa_55%)]">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-center px-5 lg:justify-start">
          <Link href="/" aria-label="IcedCar - voltar para a loja">
            <Image src="/brand/icedcar-logo.svg" alt="IcedCar" width={112} height={37} priority />
          </Link>
        </div>
      </header>

      {order ? (
        <OrderConfirmed order={order} />
      ) : pixCharge ? (
        <div className="mx-auto w-full max-w-md px-5 py-8">
          <PixPayment charge={pixCharge} onPaid={handlePixPaid} />
        </div>
      ) : items.length === 0 ? (
        <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-5 py-20 text-center">
          <ShoppingBag className="size-9 text-neutral-300" aria-hidden="true" />
          <p className="text-sm text-neutral-500">Seu carrinho está vazio.</p>
          <Link href="/#personalizar" className="rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white">
            Montar meu IcedCar
          </Link>
        </div>
      ) : (
        <>
          <div className="border-b border-neutral-200 bg-neutral-50 lg:hidden">
            <button
              type="button"
              onClick={() => setSummaryOpen((o) => !o)}
              aria-expanded={summaryOpen}
              aria-controls="mobile-summary"
              className="mx-auto flex w-full max-w-xl items-center justify-between px-5 py-4"
            >
              <span className="flex items-center gap-2 text-sm text-cta">
                <ShoppingBag className="size-4" aria-hidden="true" />
                {summaryOpen ? 'Ocultar' : 'Mostrar'} resumo do pedido
                <ChevronDown className={cn('size-4 transition-transform', summaryOpen && 'rotate-180')} aria-hidden="true" />
              </span>
              <span className="text-base font-semibold text-ink">{formatBRL(displayTotal)}</span>
            </button>
            {summaryOpen && (
              <div id="mobile-summary" className="mx-auto max-w-xl border-t border-neutral-200 px-5 py-5">
                <OrderSummary items={items} subtotal={subtotal} shipping={summaryShipping} />
              </div>
            )}
          </div>

          <div className="mx-auto flex max-w-6xl flex-col lg:flex-row">
            <main className="w-full px-5 py-6 lg:w-[55%] lg:py-10 lg:pr-14">
              <div className="mx-auto flex max-w-xl flex-col gap-6 lg:ml-auto lg:mr-0">
                <nav aria-label="Etapas do checkout">
                  <ol className="flex flex-wrap items-center gap-1.5 text-xs">
                    <li>
                      <button type="button" onClick={backToCart} className="text-cta hover:underline">
                        Carrinho
                      </button>
                    </li>
                    {CHECKOUT_STEPS.map((s, index) => (
                      <li key={s.id} className="flex items-center gap-1.5">
                        <ChevronRight className="size-3 text-neutral-400" aria-hidden="true" />
                        {index < currentIndex ? (
                          <button type="button" onClick={() => goTo(s.id)} className="text-cta hover:underline">
                            {s.label}
                          </button>
                        ) : (
                          <span
                            aria-current={index === currentIndex ? 'step' : undefined}
                            className={index === currentIndex ? 'font-semibold text-ink' : 'text-neutral-400'}
                          >
                            {s.label}
                          </span>
                        )}
                      </li>
                    ))}
                  </ol>
                </nav>

                {step === 'informacoes' && (
                  <Image
                    src="/media/checkout/banner-identificacao.webp"
                    alt="Falta pouco para o seu IcedCar estar a caminho! Preencha seus dados com segurança."
                    width={1600}
                    height={854}
                    sizes="(max-width: 640px) 100vw, 576px"
                    className="h-auto w-full rounded-lg"
                    priority
                  />
                )}
                {step === 'pagamento' && (
                  <Image
                    src="/media/checkout/banner-pagamento.webp"
                    alt="Falta pouco! Finalize sua compra com segurança."
                    width={1536}
                    height={1024}
                    sizes="(max-width: 640px) 100vw, 576px"
                    className="h-auto w-full rounded-lg"
                    priority
                  />
                )}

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
                    loading={paying}
                    error={payError}
                  />
                )}
              </div>
            </main>

            <aside aria-label="Resumo do pedido" className="hidden lg:block lg:w-[45%] lg:py-10 lg:pl-14">
              <div className="sticky top-10 max-w-sm">
                <OrderSummary items={items} subtotal={subtotal} shipping={summaryShipping} />
              </div>
            </aside>
          </div>
        </>
      )}
      <CheckoutFooter />
    </div>
  )
}
