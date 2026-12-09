'use client'
import { POST_PURCHASE_ROUTE } from '@/lib/post-purchase'

import { useNavigate } from '@tanstack/react-router'
import { pixDiscount } from '@/lib/pricing'
import Link from '@/lib/shims/link'
import Image from '@/lib/shims/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { productParams, setUserData, trackCustomEvent, trackEvent } from '@/lib/meta-pixel'
import { trackOpenAiOrderCreated } from '@/lib/openai-pixel'
import { ChevronDown, Headphones, LockKeyhole, ShieldCheck, ShoppingBag, Timer, Truck, BadgeCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getTracking } from '@/lib/utm'
import { formatBRL, useCart } from '@/components/store/cart-context'
import {
  EMPTY_CUSTOMER,
  type CustomerInfo,
  formatAddress,
  type PaymentMethod,
} from '@/lib/checkout'
import { OrderSummary } from './order-summary'
import { couponDiscount } from '@/lib/coupons'
import { StepDelivery, StepIdentification } from './step-information'
import { CollapsedStep } from './section-card'
import { CouponField } from './coupon-field'
import { StepShipping } from './step-shipping'
import { StepPayment } from './step-payment'
import { formatEta } from '@/lib/shipping'
import { trackGoogleAdsPurchase } from '@/components/google-ads-tag'
import { googleAdsAllowed } from '@/lib/google-ad-consent'
import { trackTikTok } from '@/lib/tiktok'
import { PixPayment, type PixCharge } from './pix-payment'
import { CheckoutTestimonials } from './checkout-testimonials'
import { PixSecurityModal } from './pix-security-modal'
import { STORE_ADDRESS_LINE, STORE_INFO } from '@/lib/policies'
import { openAdSettings } from '@/lib/google-ad-consent'
import { ORDER_BUMPS, type OrderBumpId } from '@/lib/order-bumps'
import { ORDER_BUMP_IMAGES } from './order-bumps'
import { getStoreSessionId } from '@/lib/store-session'
import { sendPresence } from '@/lib/presence-client'
import { HEARTBEAT_MS } from '@/lib/admin-rules'
import { formatClock, useCountdown } from './countdown'
import { storeWhatsappLink } from '@/lib/store-contact'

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
  const [summaryOpen, setSummaryOpen] = useState(false)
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
    // Etapas ficam empilhadas: leva o cliente até a etapa aberta e já foca o primeiro campo vazio.
    window.setTimeout(() => {
      document.getElementById(`etapa-${next}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      const firstField = next === 1 ? 'name' : next === 2 ? 'cep' : 'cpf'
      const input = document.getElementById(firstField) as HTMLInputElement | null
      if (input && !input.value) input.focus({ preventScroll: true })
    }, 60)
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

  const cepReady = info.cep.replace(/\D/g, '').length === 8
  const itemCount = items.reduce((n, it) => n + it.quantity, 0)
  const shownBeforeCoupon = subtotal - pixDiscount(subtotal, cardAttempted) + (cepReady ? shipping.price : 0)
  const shownTotal = shownBeforeCoupon - couponDiscount(shownBeforeCoupon, coupon)

  const summary = (
    <OrderSummary
      items={items}
      subtotal={subtotal}
      shipping={cepReady ? shipping : null}
      cardAttempted={cardAttempted}
      coupon={coupon}
      mainQuantity={coolerCount}
      onAddUnit={!atUnitLimit ? addUnit : undefined}
      onRemoveUnit={removeUnit}
      maxUnits={maxUnits}
      minUnits={1}
      couponSlot={<CouponField value={coupon} onChange={setCoupon} />}
    />
  )

  return (
    <div className="checkout-theme min-h-dvh bg-checkout-page text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-checkout-header">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <Link href="/" aria-label="IcedCar - voltar para a loja" className="shrink-0">
            <Image src="/brand/icedcar-logo.svg" alt="IcedCar" width={150} height={50} priority className="w-28" />
          </Link>
          <p className="flex items-center gap-2 text-right">
            <LockKeyhole className="size-5 shrink-0 text-success" aria-hidden="true" />
            <span className="text-[11px] font-bold uppercase leading-tight tracking-wide text-foreground">
              Pagamento<br className="sm:hidden" /> 100% seguro
            </span>
          </p>
        </div>
      </header>
      {!confirmed && !pixCharge && items.length > 0 && (
        <div className="bg-checkout-dark px-4 py-2.5 text-center text-checkout-dark-foreground">
          <p className="flex flex-wrap items-center justify-center gap-x-2 text-sm font-bold">
            <Timer className="size-4 shrink-0" aria-hidden="true" />
            {reserveLeft !== null && reserveLeft > 0
              ? <>Seu IcedCar está reservado por <span className="tabular-nums text-checkout-star">{formatClock(reserveLeft)}</span></>
              : 'Seu pedido está quase pronto!'}
          </p>
          <p className="text-xs opacity-80">
            {!cepReady ? 'Oferta com desconto válida até 18/12/2026.' : `Frete ${shipping.name}: ${formatEta(shipping, extraDays)}`}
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
          <Link href="/personalizar" className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">
            Montar meu IcedCar
          </Link>
        </div>
      ) : (
        <>
          {/* Celular: resumo recolhido numa barra, como nos checkouts da Yampi/Shopify. */}
          <section aria-label="Resumo do pedido" className="border-b border-border bg-card lg:hidden">
            <button
              type="button"
              onClick={() => setSummaryOpen((o) => !o)}
              aria-expanded={summaryOpen}
              aria-controls="order-summary-mobile"
              className="mx-auto flex w-full max-w-xl items-center justify-between gap-3 px-4 py-3.5 text-left"
            >
              <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-primary">
                <ShoppingBag className="size-4.5 shrink-0" aria-hidden="true" />
                {summaryOpen ? 'Ocultar' : 'Ver'} resumo ({itemCount} {itemCount === 1 ? 'item' : 'itens'})
                <ChevronDown className={cn('size-4 shrink-0 transition-transform', summaryOpen && 'rotate-180')} aria-hidden="true" />
              </span>
              <span className="shrink-0 text-base font-extrabold text-foreground">{formatBRL(shownTotal)}</span>
            </button>
            {summaryOpen && (
              <div id="order-summary-mobile" className="mx-auto max-w-xl border-t border-border px-4 py-4">
                {summary}
              </div>
            )}
          </section>

          <main className="mx-auto grid max-w-6xl items-start gap-5 px-4 py-5 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8 lg:py-8">
            <div className="mx-auto flex w-full min-w-0 max-w-xl flex-col gap-4 lg:max-w-none">
              <div id="etapa-1" className="scroll-mt-24">
                {step === 1 ? (
                  <StepIdentification info={info} onChange={setInfo} onValid={() => goToStep(2)} recoveryConsent={recoveryConsent} onRecoveryConsent={setRecoveryConsent} />
                ) : (
                  <CollapsedStep number={1} title="Identificação" state="done" onEdit={() => goToStep(1)}>
                    <span className="font-semibold text-foreground">{info.name}</span>
                    <br />
                    {info.email} · {info.phone}
                  </CollapsedStep>
                )}
              </div>

              <div id="etapa-2" className="scroll-mt-24">
                {step === 2 ? (
                  <StepDelivery
                    info={info}
                    onChange={setInfo}
                    onValid={submitDelivery}
                    shipping={<StepShipping selectedId={shipping.id} extraDays={extraDays} onSelect={setShipping} />}
                  />
                ) : step < 2 ? (
                  <CollapsedStep number={2} title="Entrega" state="locked">Preencha seus dados acima para liberar a entrega.</CollapsedStep>
                ) : (
                  <CollapsedStep number={2} title="Entrega" state="done" onEdit={() => goToStep(2)}>
                    {formatAddress(info)}
                    <br />
                    <span className="font-semibold text-foreground">{shipping.name} · {shipping.price === 0 ? 'Grátis' : formatBRL(shipping.price)}</span> · {formatEta(shipping, extraDays)}
                  </CollapsedStep>
                )}
              </div>

              <div id="etapa-3" className="scroll-mt-24">
                {step === 3 ? (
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
                    loading={paying}
                    error={payError}
                  />
                ) : (
                  <CollapsedStep number={3} title="Pagamento" state="locked">Preencha a entrega para liberar o pagamento.</CollapsedStep>
                )}
              </div>

              {helpLink && (
                <a href={helpLink} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center rounded-xl border border-border bg-card text-sm font-semibold text-foreground">
                  Dúvidas? Finalize com ajuda no WhatsApp
                </a>
              )}
              <div className="lg:hidden"><TrustCard /></div>
              <CheckoutTestimonials />
            </div>

            <aside aria-label="Resumo do pedido" className="hidden lg:sticky lg:top-24 lg:flex lg:flex-col lg:gap-4">
              <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <h2 className="mb-4 text-base font-extrabold text-foreground">Resumo do pedido</h2>
                {summary}
              </section>
              <TrustCard />
            </aside>
          </main>
        </>
      )}
      <CheckoutFooter />
    </div>
  )
}

const TRUST_ITEMS = [
  { icon: ShieldCheck, title: 'Compra protegida', text: 'Conexão criptografada' },
  { icon: Truck, title: 'Entrega com rastreio', text: 'Para todo o Brasil' },
  { icon: BadgeCheck, title: 'Produto original', text: 'Produção própria IcedCar' },
  { icon: Headphones, title: 'Atendimento humano', text: 'Antes e depois da compra' },
]

function TrustCard() {
  return (
    <section aria-label="Garantias" className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border">
      {TRUST_ITEMS.map(({ icon: Icon, title, text }) => (
        <div key={title} className="flex items-center gap-2.5 bg-card p-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-bold leading-tight text-foreground">{title}</span>
            <span className="block text-[11px] leading-tight text-muted-foreground">{text}</span>
          </span>
        </div>
      ))}
    </section>
  )
}

const LEGAL_LINKS = [
  { label: 'Privacidade', href: '/politicas/privacidade' },
  { label: 'Trocas e reembolso', href: '/politicas/reembolso' },
  { label: 'Entrega', href: '/politicas/entrega' },
  { label: 'Termos de uso', href: '/politicas/termos' },
]

/** Rodapé enxuto do checkout: dados da empresa e políticas, sem menus que tiram o cliente da compra. */
function CheckoutFooter() {
  return (
    <footer className="mt-6 border-t border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-6 text-center text-[11px] leading-relaxed text-muted-foreground">
        <div className="flex items-center gap-2" aria-label="Formas de pagamento">
          {['pix', 'visa', 'mastercard', 'american-express'].map((brand) => (
            <img key={brand} src={`/payments/${brand}.svg`} alt={brand} width={34} height={22} className="h-5.5 w-auto" loading="lazy" />
          ))}
        </div>
        <p>
          {STORE_INFO.legalName} · CNPJ {STORE_INFO.cnpj}
          <br />
          {STORE_ADDRESS_LINE}
        </p>
        <nav aria-label="Políticas" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          {LEGAL_LINKS.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener" className="underline-offset-2 hover:text-foreground hover:underline">{l.label}</a>
          ))}
          <button type="button" onClick={openAdSettings} className="underline-offset-2 hover:text-foreground hover:underline">Cookies</button>
        </nav>
      </div>
    </footer>
  )
}
