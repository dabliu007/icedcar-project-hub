import type { GatewayCredentials } from './gateway-rules'

const BASE_URL = 'https://api.conta.paybeehive.com.br/v1'

export class BeehiveError extends Error {
  constructor(message: string, public status: number) { super(message) }
}

export type BeehiveTransaction = {
  id: string | number
  status: string
  amount: number
  paidAt: string | null
  qrCode?: string | null
  pix?: { qrcode?: string; qrCode?: string; copyPaste?: string; expirationDate?: string; expiresAt?: string } | null
}

async function beehiveRequest<T>(path: string, init: RequestInit = {}, credentials?: GatewayCredentials, transactionId?: string): Promise<T> {
  const { resolveCredentials, rememberCredentials } = await import('./gateway-settings.server')
  const selected = credentials ?? await resolveCredentials('beehive', transactionId)
  const secret = selected?.apiKey ?? process.env.BEEHIVE_SECRET_KEY
  if (!secret) throw new BeehiveError('Chave da Beehive não configurada', 500)
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${btoa(`${secret}:x`)}`, ...init.headers },
    signal: AbortSignal.timeout(15000),
  })
  const body = await response.json().catch(() => null)
  const data = body?.data && typeof body.data === 'object' && 'id' in body.data ? body.data : body
  if (!response.ok || !data?.id) {
    console.error('[beehive] request failed', response.status, JSON.stringify(body)?.slice(0, 300))
    throw new BeehiveError('Falha ao comunicar com o gateway', response.status || 502)
  }
  if (init.method === 'POST') await rememberCredentials('beehive', String(data.id), { apiKey: secret })
  return data as T
}

export type BeehivePixInput = {
  amountCents: number
  customer: { name: string; email: string; phone: string; cpf: string }
  items: { title: string; unitPriceCents: number; quantity: number }[]
  shippingFeeCents: number
  postbackUrl: string
  ip: string
  orderRef: string
  shopUrl: string
}

export function createBeehivePix(input: BeehivePixInput, credentials?: GatewayCredentials) {
  const items = input.items.map((i) => ({ title: i.title, unitPrice: i.unitPriceCents, quantity: i.quantity, tangible: true }))
  if (input.shippingFeeCents > 0) items.push({ title: 'Frete', unitPrice: input.shippingFeeCents, quantity: 1, tangible: false })
  return beehiveRequest<BeehiveTransaction>('/transactions', {
    method: 'POST',
    body: JSON.stringify({
      amount: input.amountCents,
      paymentMethod: 'pix',
      customer: { name: input.customer.name, email: input.customer.email, phone: input.customer.phone, document: { type: 'cpf', number: input.customer.cpf } },
      items,
      pix: { expiresInSeconds: 86400 },
      postbackUrl: input.postbackUrl,
      ip: input.ip,
      metadata: { provider: 'icecar', user_email: input.customer.email, order_id: input.orderRef, checkout_url: `${input.shopUrl}/checkout`, shop_url: input.shopUrl },
    }),
  }, credentials)
}

export function getBeehiveTransaction(id: string) {
  return beehiveRequest<BeehiveTransaction>(`/transactions/${encodeURIComponent(id)}`, {}, undefined, id)
}

export function extractBeehivePixCode(tx: BeehiveTransaction) {
  return tx.pix?.qrcode ?? tx.pix?.qrCode ?? tx.pix?.copyPaste ?? tx.qrCode ?? null
}

export function isBeehivePaid(status: string) {
  return ['PAID', 'APPROVED', 'AUTHORIZED'].includes(String(status).toUpperCase())
}
