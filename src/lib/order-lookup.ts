export type OrderLookupResult = {
  name: string
  birthDate: string
  status: string
}

export const CUSTOMS_FEE = 68
// Post-purchase upsell: NF import issuance fee shown on /nota-fiscal.
export const NF_FEE = 74

export const CUSTOMS_STATUS = 'Aguardando Pagamento Alfandegário'

// STAND-BY: the Magma Data Hub plan is expired (403 "Plano expirado"), so the
// tracking form asks the customer for name and CPF again. Keep this helper and
// the /api/cpf route: when the plan is renewed, point order-tracking back here.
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
