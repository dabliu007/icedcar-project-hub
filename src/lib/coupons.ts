/** Cupons de desconto aceitos no checkout (percentual sobre os produtos). */
export const COUPONS: Record<string, number> = {
  ALEXANDRE: 0.1,
}

export function normalizeCoupon(code: unknown) {
  return String(code ?? '').trim().toUpperCase().slice(0, 30)
}

export function couponRate(code: unknown) {
  return COUPONS[normalizeCoupon(code)] ?? 0
}
