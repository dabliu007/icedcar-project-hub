export type OrderLookupResult = {
  name: string
  birthDate: string
  status: string
}

export const CUSTOMS_FEE = 72.18

const CUSTOMS_STATUS = 'Aguardando Pagamento Alfandegário'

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
