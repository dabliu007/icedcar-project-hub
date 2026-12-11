export type VisitFlow = { visits: number; personalized: number; checkout: number; generated: number; paid: number; orders: number; paidOrders: number; unlinkedOrders: number; unlinkedPaidOrders: number }

export function validateFlowPeriod(input: { from: string; to: string }) {
  const from = Date.parse(input?.from)
  const to = Date.parse(input?.to)
  if (!Number.isFinite(from) || !Number.isFinite(to) || to <= from || to - from > 366 * 86400000) throw new Error('Escolha um período válido de até 366 dias.')
  return { from: new Date(from).toISOString(), to: new Date(to).toISOString() }
}

export function readVisitFlow(value: unknown): VisitFlow {
  if (!value || typeof value !== 'object') throw new Error('Não foi possível carregar o fluxo de visitas.')
  const data = value as Record<string, unknown>
  const keys = ['visits', 'personalized', 'checkout', 'generated', 'paid', 'orders', 'paidOrders', 'unlinkedOrders', 'unlinkedPaidOrders'] as const
  const result = {} as VisitFlow
  for (const key of keys) {
    const count = data[key]
    if (typeof count !== 'number' || !Number.isSafeInteger(count) || count < 0) throw new Error('Não foi possível carregar o fluxo de visitas.')
    result[key] = count
  }
  return result
}