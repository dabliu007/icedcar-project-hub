export type StorePricing = { price: number; compareAt: number }
export const DEFAULT_STORE_PRICING: StorePricing = { price: 249.9, compareAt: 319.9 }

export function validateStorePricing(input: { price: unknown }): Pick<StorePricing, 'price'> {
  const price = Number(input?.price)
  if (!Number.isFinite(price) || price <= 0 || price > 100000 || Math.abs(price * 100 - Math.round(price * 100)) > 0.000001) throw new Error('Informe um valor positivo com no máximo dois centavos decimais.')
  return { price }
}
