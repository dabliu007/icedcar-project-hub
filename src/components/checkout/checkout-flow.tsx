'use client'
import { POST_PURCHASE_ROUTE } from '@/lib/post-purchase'

import { useNavigate } from '@tanstack/react-router'
import { pixDiscount } from '@/lib/pricing'
import Link from '@/lib/shims/link'
import { ChristmasLogo } from '@/components/store/christmas-decorations'
import { useCallback, useEffect, useRef, useState } from 'react'
import { productParams, setUserData, trackCustomEvent, trackEvent } from '@/lib/meta-pixel'
import { trackOpenAiOrderCreated } from '@/lib/openai-pixel'
import { ChevronDown, Headphones, LockKeyhole, Minus, Plus, ShieldCheck, ShoppingBag, Star, Truck, BadgeCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getTracking } from '@/lib/utm'
import { formatBRL, useCart } from '@/components/store/cart-context'
import {
  EMPTY_CUSTOMER,
  type CustomerInfo,
  type PaymentMethod,
} from '@/lib/checkout'
import { OrderSummary } from './order-summary'
import { couponDiscount } from '@/lib/coupons'
import { ContinueButton, StepDelivery, StepIdentification } from './step-information'
import { StepShipping } from './step-shipping'
import { StepPayment } from './step-payment'
import { formatEta } from '@/lib/shipping'
import { trackGoogleAdsPurchase } from '@/components/google-ads-tag'
import { googleAdsAllowed } from '@/lib/google-ad-consent'
import { trackTikTok } from '@/lib/tiktok'
import { PixPayment, type PixCharge } from './pix-payment'
import { CheckoutTestimonials } from './checkout-testimonials'
import { PixSecurityModal } from './pix-security-modal'
import { SiteFooter } from '@/components/store/site-footer'
import { ORDER_BUMPS, type OrderBumpId } from '@/lib/order-bumps'
import { ORDER_BUMP_IMAGES } from './order-bumps'
import { getStoreSessionId } from '@/lib/store-session'
import { sendPresence } from '@/lib/presence-client'
import { HEARTBEAT_MS } from '@/lib/admin-rules'
import { formatClock, useCountdown } from './countdown'
import { Button } from '@/components/ui/button'
import { storeWhatsappLink } from '@/lib/store-contact'

const STEP_LABELS = ['Identificação', 'Entrega', 'Pagamento']
const SPLIT_PIX_SESSION_KEY = 'icecar-split-pix-v1'

export function CheckoutFlow() {
  const { items, subtotal, shipping, extraDays, setShipping, setCep, clear, addItem, removeItem, incrementItem, hydrated } = useCart()
  const navigate = useNavigate()
  const [info, setInfo] = useState<CustomerInfo>(EMPTY_CUSTOMER)
  const [recoveryConsent, setRecoveryConsent] = useState(false)
  useEffect(() => {
    if (!hydrated || !info.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email) || info.phone.replace(/\D/g, '').length < 10 || !items.length) return
    const timer = setTimeout(() => {
      void fetch('/api/recovery-capture', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        sessionId: getStoreSessionId(), name: info.name, email: info.email, phone: info.phone, consent: recoveryConsent,
        shippingId: shipping.id, cart: items.map(({ title, description, price, quantity, productId, customModel }) => ({ title, description, price, quantity, productId, customModel })),
      }) }).catch(() => {})
    }, 1000)
    return () => clearTimeout(timer)
  }, [hydrated, info.name, info.email, info.phone, items, shipping.id, recoveryConsent])
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [summaryOpen, setSummaryOpen] = useState(true)
  const [confirmed, setConfirmed] = useState(false)
  const [pixCharge, setPixCharge] = useState<PixCharge | null>(null)
  // A bank-app round trip or refresh must not create another full payment after one part is paid.
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(SPLIT_PIX_SESSION_KEY)
      if (!raw) return
      const saved = JSON.parse(raw) as PixCharge
      if (saved.parts && saved.parts.length >= 2 && saved.parts.length <= 3 && typeof saved.transactionId === 'string'
        && /^mfy_[\w-]+$/.test(saved.transactionId) && Number.isFinite(saved.amount)
        && saved.parts.every(p => typeof p.pixCode === 'string' && typeof p.transactionId === 'string' && Number.isFinite(p.amount))) setPixCharge(saved)
    } catch { /* Blocked storage keeps the current in-memory payment available. */ }
  }, [])
  const [pixNotice, setPixNotice] = useState(false)
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState<string | null>(null)
  // Desconto de 5% no Pix só depois de o cliente tentar pagar no cartão.
  const [cardAttempted, setCardAttempted] = useState(false)
  const [coupon, setCoupon] = useState<string | null>(null)

  const pixelItems = () => items.map(({ price, quantity }) => ({ price, quantity }))

  // Quantidade de coolers no pedido: cada unidade é personalizada e tem sua própria placa.
  const coolerItems = items.filter((item) => !item.productId)
  const coolerCount = coolerItems.reduce((n, item) => n + item.quantity, 0)
  const maxUnits = 10
  const atUnitLimit = items.reduce((n, item) => n + item.quantity, 0) >= maxUnits
  const addUnit = () => {
    const last = coolerItems[coolerItems.length - 1]
    if (last) incrementItem(last.id)
  }
  const removeUnit = () => {
    if (coolerCount <= 1) return
    const last = coolerItems[coolerItems.length - 1]
    if (last) {
      removeItem(last.id)
      setPlates((prev) => {
        if (!(last.id in prev)) return prev
        const next = { ...prev }
        delete next[last.id]
        return next
      })
    }
  }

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
        { ...productParams(pixelItems(), pixCharge?.amount ?? subtotal + shipping.price), order_id: number, payment_method: method },
        `purchase-${number}`,
      )
      trackGoogleAdsPurchase(pixCharge?.amount ?? subtotal + shipping.price, number)
      if (pixCharge) trackTikTok('Purchase', productParams(pixelItems(), pixCharge.amount), `purchase-${pixCharge.transactionId}`, pixCharge.transactionId)
    }
    setConfirmed(true)
    try { window.sessionStorage.removeItem(SPLIT_PIX_SESSION_KEY) } catch {}
    setPixCharge(null)
    clear()
    void navigate({
      to: POST_PURCHASE_ROUTE,
      search: {
        pedido: number,
        nome: info.name,
        email: info.email,
        valor: (pixCharge?.amount ?? subtotal + shipping.price).toFixed(2),
        entrega: formatEta(shipping, extraDays),
        transacao: pixCharge?.transactionId,
      },
    })
  }

  const handlePixPaid = useCallback(() => {
    if (pixCharge) confirmOrder(pixCharge.orderRef, 'pix')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pixCharge])

  const [plates, setPlates] = useState<Record<string, string>>({})
  // Placas escolhidas na personalização chegam preenchidas; o cliente ainda pode trocar aqui.
  useEffect(() => {
    setPlates((prev) => {
      let changed = false
      const next = { ...prev }
      for (const item of items) {
        if (!item.productId && item.plate && !(item.id in next)) { next[item.id] = item.plate; changed = true }
      }
      return changed ? next : prev
    })
  }, [items])

  useEffect(() => {
    if (!hydrated) return
    const send = (visible = document.visibilityState === 'visible') => {
      void sendPresence({ id: getStoreSessionId(), page: '/checkout', device: matchMedia('(max-width: 767px)').matches ? 'mobile' : 'desktop', tracking: getTracking(), ...(visible ? { cart: items.map(({ title, description, price, quantity }) => ({ title, description, price, quantity })), cartTotal: items.length ? subtotal + shipping.price : 0, customer: { name: info.name, email: info.email, phone: info.phone, step } } : {}) }, visible)
    }
    const visibility = () => send()
    const hide = () => send(false)
    const timeout = setTimeout(() => send(), 300)
    const interval = setInterval(() => { if (document.visibilityState === 'visible') send() }, HEARTBEAT_MS)
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', hide)
    return () => { clearTimeout(timeout); clearInterval(interval); document.removeEventListener('visibilitychange', visibility); window.removeEventListener('pagehide', hide) }
  }, [hydrated, info.name, info.email, info.phone, step, items, subtotal, shipping.price])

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
      const origem = (window as unknown as { BlackCatOrigem?: { token: () => Promise<string> } }).BlackCatOrigem
      const originToken = origem ? await Promise.race([origem.token().catch(() => ''), new Promise<string>((r) => setTimeout(() => r(''), 3000))]) : ''
      const response = await fetch('/api/pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: getStoreSessionId(),
          originToken,
          adPermissionAllowed: googleAdsAllowed(),
          info,
          shippingId: shipping.id,
          cardAttempted,
          coupon,
          tracking: getTracking(),
          items: items.map(({ id, title, description, price, quantity, productId }) => ({
            productId,
            title: `${title} – ${description}${!productId && plates[id]?.trim() ? ` • Placa (brinde): ${plates[id].trim().toUpperCase()}` : ''}${!productId ? ' • Brinde Liquida Natal: copo personalizado' : ''}`,
            price,
            quantity,
          })),
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error ?? 'Não foi possível gerar o Pix.')
      setPixCharge(data as PixCharge)
      if (Array.isArray(data.parts) && data.parts.length > 1) {
        try { window.sessionStorage.setItem(SPLIT_PIX_SESSION_KEY, JSON.stringify(data)) } catch {}
      }
      trackCustomEvent('PixGerado', productParams(pixelItems(), subtotal + shipping.price))
      trackOpenAiOrderCreated()
      window.scrollTo({ top: 0 })
    } catch (error) {
      setPayError(error instanceof Error ? error.message : 'Não foi possível gerar o Pix.')
    } finally {
      setPaying(false)
    }
  }

  const beforeCoupon = subtotal - pixDiscount(subtotal, cardAttempted) + shipping.price
  const displayTotal = beforeCoupon - couponDiscount(beforeCoupon, coupon)

  const goToStep = (next: 1 | 2 | 3) => {
    setStep(next)
    window.scrollTo({ top: 0 })
  }

  const reserveLeft = useCountdown('icecar-reserve-start', 10)
  const helpLink = storeWhatsappLink(`Olá! Estou finalizando meu pedido do IcedCar${info.name ? ` (${info.name.split(' ')[0]})` : ''} e preciso de ajuda.`)

  const submitDelivery = () => {
    setCep(info.cep)
    setUserData({ email: info.email, phone: info.phone, name: info.name, cep: info.cep, city: info.city, state: info.state })
    trackEvent('Lead', { value: Number(subtotal.toFixed(2)), currency: 'BRL' })
    trackCustomEvent('AddShippingInfo', { ...productParams(pixelItems(), subtotal + shipping.price), shipping_tier: shipping.name })
    goToStep(3)
  }

  // O aviso de pagamento processado com segurança pela GM SOLUÇÕES DIGITAIS abre antes de qualquer Pix ser gerado.
  const submitCheckout = () => {
    setPixNotice(true)
    void handlePay('pix')
  }

  return (
    <div className="checkout-theme min-h-dvh bg-checkout-page text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-checkout-header">
        <div className="mx-auto flex h-16 max-w-xl items-center justify-between gap-3 px-4">
          <span className="size-5" aria-hidden="true" />
          <Link href="/" aria-label="IcedCar - voltar para a loja" className="shrink-0">
            <ChristmasLogo priority imageClassName="w-28" />
          </Link>
          <LockKeyhole className="size-5 shrink-0" aria-label="Conexão criptografada" />
        </div>
      </header>
      {!confirmed && !pixCharge && items.length > 0 && (
        <div className="bg-checkout-dark px-4 py-3 text-center text-checkout-dark-foreground">
          <p className="text-sm font-bold">
            {reserveLeft !== null && reserveLeft > 0
              ? <>Seu IcedCar está reservado por <span className="tabular-nums text-primary">{formatClock(reserveLeft)}</span></>
              : 'Seu pedido está quase pronto!'}
          </p>
          <p className="text-xs opacity-80">
            {info.cep.replace(/\D/g, '').length !== 8 ? 'Liquida Natal até 18/12/2026.' : `Frete ${shipping.name}: ${formatEta(shipping, extraDays)}`}
          </p>
        </div>
      )}
      {pixNotice && pixCharge && !confirmed && (
        <PixSecurityModal onConfirm={() => setPixNotice(false)} onCancel={() => setPixNotice(false)} />
      )}
      {confirmed ? null : pixCharge ? (
        <div className="mx-auto w-full max-w-lg px-5 py-10">
          <PixPayment charge={pixCharge} onPaid={handlePixPaid} />
        </div>
      ) : !hydrated ? (
        <div className="mx-auto max-w-md px-5 py-20 text-center text-sm text-muted-foreground">Carregando seu carrinho…</div>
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
          <div className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-5">
            <ol aria-label="Etapas do checkout" className="relative grid grid-cols-3 px-2">
              <span aria-hidden="true" className="absolute left-[16.67%] right-[16.67%] top-4 h-0.5 bg-border" />
              <span
                aria-hidden="true"
                className="absolute left-[16.67%] top-4 h-0.5 bg-checkout-dark transition-all"
                style={{ width: `${(step - 1) * 33.333}%` }}
              />
              {STEP_LABELS.map((label, i) => {
                const n = (i + 1) as 1 | 2 | 3
                const done = n <= step
                return (
                  <li key={label} className="relative flex flex-col items-center gap-1.5 text-center">
                    <Button variant="ghost"
                      type="button"
                      disabled={n >= step}
                      onClick={() => goToStep(n)}
                      aria-label={n < step ? `Voltar para ${STEP_LABELS[i]}` : undefined}
                      className={cn(
                        'flex size-8 items-center justify-center rounded-full border-2 text-sm font-bold',
                        done ? 'border-checkout-dark bg-checkout-dark text-checkout-dark-foreground' : 'border-border bg-checkout-page text-muted-foreground',
                      )}
                    >
                      {n}
                    </Button>
                    <span className={cn('text-[11px]', n === step ? 'font-semibold text-foreground' : 'text-muted-foreground')}>{STEP_LABELS[i]}</span>
                  </li>
                )
              })}
            </ol>

            <section aria-label="Resumo do pedido" className="rounded-xl border border-border bg-card shadow-sm">
              <Button variant="ghost"
                type="button"
                onClick={() => setSummaryOpen((o) => !o)}
                aria-expanded={summaryOpen}
                aria-controls="order-summary"
                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="text-xs font-bold uppercase tracking-wide text-foreground">
                    Resumo ({items.reduce((n, it) => n + it.quantity, 0)})
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  {!summaryOpen && <span className="text-sm font-bold">{formatBRL(info.cep.replace(/\D/g, '').length !== 8 ? displayTotal - shipping.price : displayTotal)}</span>}
                  <ChevronDown className={cn('size-4 transition-transform', summaryOpen && 'rotate-180')} aria-hidden="true" />
                </span>
              </Button>
              {summaryOpen && (
                <div id="order-summary" className="border-t border-border p-4">
                  <OrderSummary
                    compact
                    items={items}
                    subtotal={subtotal}
                    shipping={info.cep.replace(/\D/g, '').length !== 8 ? null : shipping}
                    cardAttempted={cardAttempted}
                    coupon={coupon}
                    mainQuantity={coolerCount}
                    onAddUnit={!atUnitLimit ? addUnit : undefined}
                    onRemoveUnit={removeUnit}
                    maxUnits={maxUnits}
                    minUnits={1}
                  />
                  {info.cep.replace(/\D/g, '').length === 8 && <p className="mt-3 flex items-start gap-2 border-t border-border pt-3 text-xs text-muted-foreground"><Truck className="size-4 shrink-0" aria-hidden="true" />{formatEta(shipping, extraDays)}</p>}
                </div>
              )}
            </section>

            {coolerCount > 0 && (
              <section aria-label="Quantidade de coolers" className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground">Quantidade de coolers</p>
                  <p className="text-xs text-muted-foreground">Cada unidade é personalizada e tem sua própria placa.</p>
                </div>
                <div className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-checkout-page p-1">
                  <Button variant="ghost"
                    type="button"
                    onClick={removeUnit}
                    disabled={coolerCount <= 1}
                    aria-label="Remover uma unidade"
                    className="flex size-8 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted disabled:opacity-40"
                  >
                    <Minus className="size-4" aria-hidden="true" />
                  </Button>
                  <span className="min-w-8 text-center text-sm font-bold text-foreground" aria-live="polite">
                    {coolerCount}
                  </span>
                  <Button variant="ghost"
                    type="button"
                    onClick={addUnit}
                    disabled={atUnitLimit}
                    aria-label="Adicionar uma unidade"
                    className="flex size-8 items-center justify-center rounded-full bg-checkout-dark text-checkout-dark-foreground transition-opacity hover:opacity-85 disabled:opacity-40"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </section>
            )}

            {step === 1 && (
              <>
                <StepIdentification info={info} onChange={setInfo} onValid={() => goToStep(2)} recoveryConsent={recoveryConsent} onRecoveryConsent={setRecoveryConsent} />
                <ContinueButton formId="checkout-form-step1" label="Continuar para Entrega" />
                {helpLink && (
                  <a href={helpLink} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center rounded-lg border border-border bg-card text-sm font-semibold text-foreground">
                    Dúvidas? Finalize com ajuda no WhatsApp
                  </a>
                )}
                <CheckoutTestimonials />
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
                coupon={coupon}
                onCouponChange={setCoupon}
                plates={items.filter((item) => !item.productId).map((item, n, all) => ({ id: item.id, label: all.length > 1 ? `Cooler ${n + 1}: ${item.description.split(' • ')[0]}` : item.description.split(' • ')[0], value: plates[item.id] ?? '' }))}
                onPlateChange={(id, value) => setPlates((prev) => ({ ...prev, [id]: value }))}
                selectedBumps={items.flatMap((item) => item.productId ? [item.productId] : [])}
                onToggleBump={toggleBump}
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
      <SiteFooter />
    </div>
  )
}

const TRUST_ITEMS = [
  { icon: ShieldCheck, title: 'Conexão protegida', text: 'Dados transmitidos por conexão criptografada.' },
  { icon: Truck, title: 'Entrega com rastreio', text: 'Acompanhe seu pedido; opções de frete e prazos são informados na compra.' },
  { icon: BadgeCheck, title: 'Produto Original', text: 'Cooler IcedCar original, com produção própria.' },
  { icon: Headphones, title: 'Atendimento Humanizado', text: 'Nossa equipe está pronta para te atender antes, durante e depois da compra.' },
]

function TrustCard() {
  return (
    <section aria-label="Garantias" className="rounded-xl border border-border bg-card px-4 shadow-sm">
      {TRUST_ITEMS.map(({ icon: Icon, title, text }) => (
        <div key={title} className="flex gap-3 border-b border-border py-4 last:border-b-0">
          <Icon className="mt-5 size-6 shrink-0 text-foreground" aria-hidden="true" />
          <div className="min-w-0">
            <div className="flex gap-0.5" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-3.5 fill-checkout-star text-checkout-star" />
              ))}
            </div>
            <p className="mt-1 text-sm font-bold text-foreground">{title}</p>
            <p className="text-xs leading-relaxed text-muted-foreground">{text}</p>
          </div>
        </div>
      ))}
    </section>
  )
}
