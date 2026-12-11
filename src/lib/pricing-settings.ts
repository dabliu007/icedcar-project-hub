export type StorePricing = { paymentBeneficiary?: string; price: number; compareAt: number; googlePrice?: number; facebookPrice?: number; tiktokPrice?: number }
export const DEFAULT_STORE_PRICING: StorePricing = { price: 197, compareAt: 269.9, googlePrice: 197, facebookPrice: 197, tiktokPrice: 99.9 }

export type PricingInput = { price: unknown; googlePrice?: unknown; facebookPrice?: unknown; tiktokPrice?: unknown }
export function validateStorePricing(input: PricingInput): Omit<StorePricing, 'compareAt'> {
  const validate = (value: unknown) => {
    const price = Number(value)
    if (!Number.isFinite(price) || price <= 0 || price > 100000 || Math.abs(price * 100 - Math.round(price * 100)) > 0.000001) throw new Error('Informe um valor positivo com no máximo duas casas decimais.')
    return price
  }
  return { price: validate(input?.price),
    ...(input.googlePrice !== undefined ? { googlePrice: validate(input.googlePrice) } : {}),
    ...(input.facebookPrice !== undefined ? { facebookPrice: validate(input.facebookPrice) } : {}),
    ...(input.tiktokPrice !== undefined ? { tiktokPrice: validate(input.tiktokPrice) } : {}) }
}
