/** Cupons válidos no checkout. O desconto incide sobre o total (produtos + frete). */
export const COUPONS: Record<string, number> = { NOVEMBRO: 0.1 }

export function normalizeCoupon(code: unknown): string | null {
  if (typeof code !== 'string') return null
  const c = code.trim().toUpperCase()
  return c in COUPONS ? c : null
}

export function couponRate(code: unknown): number {
  const c = normalizeCoupon(code)
  return c ? COUPONS[c] : 0
}

/** Valor do desconto do cupom sobre o total informado (em reais). */
export function couponDiscount(total: number, code: unknown): number {
  return Math.round(total * couponRate(code) * 100) / 100
}
