import { useEffect, useState } from 'react'
import { getTracking } from '@/lib/utm'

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
  tiktok: { price: 149.9, compareAt: 319.9 },
  default: { price: 149.9, compareAt: 319.9 },
}

/** Preço da oferta de saída (back redirect) do checkout. */
export const BACK_REDIRECT_PRICE = 139.9

export function getPricing(origin?: string): Pricing {
  return origin === 'tiktok' ? PRICING_BY_ORIGIN.tiktok : PRICING_BY_ORIGIN.default
}

/** Todos os preços válidos do produto principal, usados para validar o pedido no servidor. */
export const VALID_PRODUCT_PRICES: number[] = [
  PRICING_BY_ORIGIN.tiktok.price,
  PRICING_BY_ORIGIN.default.price,
  BACK_REDIRECT_PRICE,
]

/** Preços da origem padrão — usados em SEO/JSON-LD e no servidor. */
export const PRICE = PRICING_BY_ORIGIN.default.price
export const COMPARE_AT = PRICING_BY_ORIGIN.default.compareAt
export const DISCOUNT_PERCENT = Math.round((1 - PRICE / COMPARE_AT) * 100)

/** Preços da origem do visitante (TikTok ou padrão), sem oferta de saída. */
export function usePricing() {
  const [pricing, setPricing] = useState<Pricing>(PRICING_BY_ORIGIN.default)
  useEffect(() => {
    setPricing(getPricing(getTracking().origem))
  }, [])
  const price = pricing.price
  return {
    price,
    compareAt: pricing.compareAt,
    discount: Math.round((1 - price / pricing.compareAt) * 100),
  }
}

/** Kits de unidades do cooler: total cobrado por quantidade de unidades personalizadas. Só 1 unidade é vendida. */
export const KITS = [
  { units: 1, total: 149.9 },
] as const

/** Total do produto principal para N unidades; acima do maior kit, cada unidade extra sai pelo preço cheio. */
export function kitTotal(units: number): number {
  if (units <= 0) return 0
  const top = KITS[KITS.length - 1]
  const kit = KITS.find((k) => k.units === units)
  const total = kit ? kit.total : top.total + (units - top.units) * PRICE
  return Math.round(total * 100) / 100
}

/** Divide o total do kit em preços por unidade (centavos que sobram vão nas primeiras), somando exatamente o total. */
export function kitUnitPrices(units: number): number[] {
  const cents = Math.round(kitTotal(units) * 100)
  const base = Math.floor(cents / units)
  const rest = cents - base * units
  return Array.from({ length: units }, (_, i) => (base + (i < rest ? 1 : 0)) / 100)
}

/** Preço cobrado por cooler: a oferta de saída só vale quando há exatamente 1 unidade no carrinho. */
export function mainUnitPrices(units: number, offerPrice: number | null): number[] {
  if (units === 1 && offerPrice != null && offerPrice < PRICE) return [offerPrice]
  return kitUnitPrices(units)
}

/** Preços aceitos para o cooler conforme a quantidade: a oferta de saída vale só para 1 unidade. */
export function validMainPrices(units: number): number[] {
  const prices = [...new Set(VALID_PRODUCT_PRICES)]
  return units === 1 ? prices : prices.filter((price) => price !== BACK_REDIRECT_PRICE)
}
