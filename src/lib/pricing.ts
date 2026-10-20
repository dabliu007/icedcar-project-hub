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

/** Checkout externo para onde o cliente é levado ao clicar em comprar. */
export const CHECKOUT_URL = 'https://pagamento.icecar.com.br/pay/1e352f9c-5d89-4617-b839-de6366d3a9d3'

export type Pricing = {
  /** Preço de venda do IcedCar. */
  price: number
  /** Preço de referência riscado na vitrine. */
  compareAt: number
}

/** Preço igual para todas as origens; referências riscadas preservadas. */
export const PRICING_BY_ORIGIN: { tiktok: Pricing; default: Pricing } = {
  tiktok: { price: 297.9, compareAt: 399.9 },
  default: { price: 297.9, compareAt: 399.9 },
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
