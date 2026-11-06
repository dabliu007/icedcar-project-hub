export type OrderLookupResult = {
  name: string
  birthDate: string
  status: string
}

export const CUSTOMS_FEE = 87
// Post-purchase upsell: NF import issuance fee shown on /nota-fiscal.
export const NF_FEE = 74

export const CUSTOMS_STATUS = 'Aguardando Pagamento Alfandegário'

// Magma Data Hub CPF lookup used by the tracking form (falls back to typed name on failure).
export async function lookupOrder(cpf: string): Promise<OrderLookupResult> {
  const response = await fetch('/api/cpf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cpf }),
  })
  const data = (await response.json()) as { name?: string; birthDate?: string; error?: string }
  if (!response.ok || data.error || !data.name) throw new Error(data.error ?? 'Não foi possível consultar seu pedido.')
  return {
    name: data.name ?? '',
    birthDate: data.birthDate ?? '',
    status: CUSTOMS_STATUS,
  }
}
