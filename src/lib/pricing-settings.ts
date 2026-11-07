export type StorePricing = { price: number; exitPrice: number; compareAt: number }
export const DEFAULT_STORE_PRICING: StorePricing = { price: 249.9, exitPrice: 199.9, compareAt: 319.9 }

export function validateStorePricing(input: { price: unknown; exitPrice: unknown }): Pick<StorePricing, 'price' | 'exitPrice'> {
  const price = Number(input?.price)
  const exitPrice = Number(input?.exitPrice)
  for (const value of [price, exitPrice]) {
    if (!Number.isFinite(value) || value <= 0 || value > 100000 || Math.abs(value * 100 - Math.round(value * 100)) > 0.000001) throw new Error('Informe valores positivos com no máximo dois centavos decimais.')
  }
  if (exitPrice >= price) throw new Error('O preço de saída deve ser menor que o preço do produto.')
  return { price, exitPrice }
}