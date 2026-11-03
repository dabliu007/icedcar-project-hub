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

/** Desconto do cupom: o total com desconto é arredondado ao real cheio mais próximo (a adquirente não aceita centavos). */
export function couponDiscount(total: number, code: unknown): number {
  const rate = couponRate(code)
  if (!rate) return 0
  return Math.round((total - Math.round(total * (1 - rate))) * 100) / 100
}
