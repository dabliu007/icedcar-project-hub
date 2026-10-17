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

/** Preço de venda do IcedCar e preço de referência riscado na vitrine. */
export const PRICE = 147.9
export const COMPARE_AT = 319.9

/** Desconto exibido nas etiquetas, calculado a partir dos dois preços acima. */
export const DISCOUNT_PERCENT = Math.round((1 - PRICE / COMPARE_AT) * 100)


/** Preço especial oferecido quando o visitante tenta sair do site. */
export const OFFER_PRICE = 129.9

/** Taxa de liberação alfandegária cobrada no rastreio quando o pedido fica retido na alfândega. */
export const CUSTOMS_FEE = 57.12
