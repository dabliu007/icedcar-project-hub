/** Shared catalog: checkout and Pix validation use the same product IDs and prices. */
export const ORDER_BUMPS = [
  { id: 'copo-termico', title: 'Copo Térmico Personalizado', price: 32.9 },
  { id: 'caixa-som', title: 'Caixa de Som Portátil Personalizada', price: 87 },
] as const

export type OrderBumpId = (typeof ORDER_BUMPS)[number]['id']