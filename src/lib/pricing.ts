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
export const PRICE = 197
export const COMPARE_AT = 319.9

/** Desconto exibido nas etiquetas, calculado a partir dos dois preços acima. */
export const DISCOUNT_PERCENT = Math.round((1 - PRICE / COMPARE_AT) * 100)


/** Preço especial oferecido quando o visitante tenta sair do site. */
export const OFFER_PRICE = 149

/** Fator aplicado aos produtos: desconto Pix pós-cartão e cupom, acumulados. */
export function itemsFactor(cardAttempted = false, couponRate = 0) {
  return (cardAttempted ? 1 - CARD_PIX_DISCOUNT : 1) * (1 - couponRate)
}

/** Desconto total (em reais) sobre o subtotal dos produtos. */
export function totalDiscount(subtotal: number, cardAttempted = false, couponRate = 0) {
  const cents = Math.round(subtotal * 100)
  return (cents - Math.round(cents * itemsFactor(cardAttempted, couponRate))) / 100
}
