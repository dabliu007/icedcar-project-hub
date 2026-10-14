export const MAX_INSTALLMENTS = 3
export const INSTALLMENT_INTEREST = 0.1

export function installmentValue(price: number, installments = MAX_INSTALLMENTS) {
  return Math.round((price / installments) * (1 + INSTALLMENT_INTEREST) * 100) / 100
}

export function installmentTotal(price: number, installments = MAX_INSTALLMENTS) {
  return Math.round(installmentValue(price, installments) * installments * 100) / 100
}

/** Desconto aplicado aos produtos quando o pagamento é feito via Pix. */
export const PIX_DISCOUNT = 0.1

export function pixDiscount(subtotal: number) {
  return Math.round(subtotal * PIX_DISCOUNT * 100) / 100
}

/** Preço de venda do IcedCar e preço de referência riscado na vitrine. */
export const PRICE = 197
export const COMPARE_AT = 259.9

/** Desconto exibido nas etiquetas, calculado a partir dos dois preços acima. */
export const DISCOUNT_PERCENT = Math.round((1 - PRICE / COMPARE_AT) * 100)

