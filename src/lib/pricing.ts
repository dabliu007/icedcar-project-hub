import { createContext, useContext } from 'react'
import { DEFAULT_STORE_PRICING, type StorePricing } from './pricing-settings'

export const PricingContext = createContext<StorePricing>(DEFAULT_STORE_PRICING)

export const MAX_INSTALLMENTS = 3
export const INSTALLMENT_INTEREST = 0.1

export function installmentValue(price: number, installments = MAX_INSTALLMENTS) {
  return Math.round((price / installments) * (1 + INSTALLMENT_INTEREST) * 100) / 100
}

export function installmentTotal(price: number, installments = MAX_INSTALLMENTS) {
  return Math.round(installmentValue(price, installments) * installments * 100) / 100
}

/** Desconto aplicado aos produtos SOMENTE quando o cliente tenta pagar no cartão e migra para o Pix. Pix direto = valor cheio. */
export const CARD_PIX_DISCOUNT = 0.05

export function pixDiscount(subtotal: number, cardAttempted = false) {
  if (!cardAttempted) return 0
  return Math.round(subtotal * CARD_PIX_DISCOUNT * 100) / 100
}

export type Pricing = {
  /** Preço de venda do IcedCar. */
  price: number
  /** Preço de referência riscado na vitrine. */
  compareAt: number
}

/** Preço igual para todas as origens; referências riscadas preservadas. */
export const PRICING_BY_ORIGIN: { tiktok: Pricing; default: Pricing } = {
  tiktok: { price: 197, compareAt: 399.9 },
  default: { price: 197, compareAt: 399.9 },
}

export function getPricing(origin?: string): Pricing {
  return origin === 'tiktok' ? PRICING_BY_ORIGIN.tiktok : PRICING_BY_ORIGIN.default
}

/** Todos os preços válidos do produto principal, usados para validar o pedido no servidor. */
export const VALID_PRODUCT_PRICES: number[] = [
  PRICING_BY_ORIGIN.tiktok.price,
  PRICING_BY_ORIGIN.default.price,
]

/** Preços da origem padrão — usados em SEO/JSON-LD e no servidor. */
export const PRICE = PRICING_BY_ORIGIN.default.price
export const COMPARE_AT = PRICING_BY_ORIGIN.default.compareAt
export const DISCOUNT_PERCENT = Math.round((1 - PRICE / COMPARE_AT) * 100)

/** Preços da origem do visitante (TikTok ou padrão), sem oferta de saída. */
export function usePricing() {
  const pricing = useContext(PricingContext)
  const price = pricing.price
  return {
    price,
    compareAt: pricing.compareAt,
    discount: Math.max(0, Math.round((1 - price / pricing.compareAt) * 100)),
  }
}

/** Kits de unidades do cooler: total cobrado por quantidade de unidades personalizadas. Só 1 unidade é vendida. */
export const KITS = [
  { units: 1, total: 197 },
] as const

/** Total do produto principal para N unidades; acima do maior kit, cada unidade extra sai pelo preço cheio. */
export function kitTotal(units: number, price = PRICE): number {
  if (units <= 0) return 0
  const total = units * price
  return Math.round(total * 100) / 100
}

/** Divide o total do kit em preços por unidade (centavos que sobram vão nas primeiras), somando exatamente o total. */
export function kitUnitPrices(units: number, price = PRICE): number[] {
  const cents = Math.round(kitTotal(units, price) * 100)
  const base = Math.floor(cents / units)
  const rest = cents - base * units
  return Array.from({ length: units }, (_, i) => (base + (i < rest ? 1 : 0)) / 100)
}

/** Preço cobrado por cooler: sempre o preço cheio do kit. */
export function mainUnitPrices(units: number, pricing: StorePricing = DEFAULT_STORE_PRICING): number[] {
  return kitUnitPrices(units, pricing.price)
}

/** Preço especial para quem chega por link de anúncio do TikTok (ttclid ou utm_source com "tiktok"). */
export const TIKTOK_AD_PRICE = 99.9

export function isTiktokAdVisit(t: { ttclid?: unknown; utm_source?: unknown } | null | undefined): boolean {
  if (!t) return false
  return (typeof t.ttclid === 'string' && t.ttclid.length > 0) || (typeof t.utm_source === 'string' && /tiktok/i.test(t.utm_source))
}

export type PriceOrigin = 'organic' | 'google' | 'facebook' | 'tiktok'
export function priceOriginForVisit(t: Record<string, unknown> | null | undefined): PriceOrigin {
  if (!t) return 'organic'
  if (['google', 'facebook', 'tiktok', 'organic'].includes(String(t.price_origin))) return t.price_origin as PriceOrigin
  const source = typeof t.utm_source === 'string' ? t.utm_source.toLowerCase() : ''
  const medium = typeof t.utm_medium === 'string' ? t.utm_medium.toLowerCase() : ''
  const click = (key: string) => typeof t[key] === 'string' && String(t[key]).length > 0
  if (click('ttclid')) return 'tiktok'
  if (click('fbclid')) return 'facebook'
  if (['gclid', 'gbraid', 'wbraid'].some(click)) return 'google'
  if (/organic|organico|orgânico/.test(medium)) return 'organic'
  if (/tiktok/.test(source)) return 'tiktok'
  if (/^(facebook|fb|instagram|ig|meta)([._-].*)?$/.test(source)) return 'facebook'
  if (/^(google|googleads|adwords)([._-].*)?$/.test(source)) return 'google'
  return 'organic'
}

/** Shared by storefront and Pix validation; organic remains the public catalog price. */
export function pricingForVisit(pricing: StorePricing, origin: PriceOrigin | boolean): StorePricing {
  const channel = origin === true ? 'tiktok' : origin === false ? 'organic' : origin
  const price = channel === 'google' ? pricing.googlePrice ?? pricing.price : channel === 'facebook' ? pricing.facebookPrice ?? pricing.price : channel === 'tiktok' ? pricing.tiktokPrice ?? TIKTOK_AD_PRICE : pricing.price
  return { ...pricing, price }
}

/** Preços aceitos para o cooler conforme a quantidade. */
export function validMainPrices(units: number, pricing: StorePricing = DEFAULT_STORE_PRICING): number[] {
  return [pricing.price]
}
