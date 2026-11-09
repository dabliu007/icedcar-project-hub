import type { GatewayCredentials } from './gateway-rules'
import { TransactionNotFoundError } from './gateway-errors'

// UniPay runs on the FastSoft API: Basic auth with "x:SECRET_KEY", amounts in cents.
const DEFAULT_BASE_URL = 'https://api.fastsoftbrasil.com'

export type UnipayTransaction = {
  id: string
  status: string
  amount: number
  paidAt: string | null
  pixCode: string | null
  expiresAt: string | null
}

type Raw = Record<string, any>
const str = (v: unknown) => (typeof v === 'string' && v.length > 0 ? v : null)
const validDate = (v: string | null) => (v && /^20\d\d-/.test(v) && !Number.isNaN(Date.parse(v)) ? v : null)

export function normalizeUnipay(body: Raw): UnipayTransaction {
  const tx: Raw = body?.data ?? body ?? {}
  const pix: Raw = tx.pix ?? tx.paymentData ?? {}
  return {
    id: String(tx.id ?? tx.transactionId ?? ''),
    status: String(tx.status ?? ''),
    amount: Number(tx.amount ?? 0),
    paidAt: str(tx.paidAt) ?? str(tx.paid_at),
    pixCode: str(pix.qrcode) ?? str(pix.qrCode) ?? str(pix.copyPaste) ?? str(pix.emv),
    expiresAt: validDate(str(pix.expirationDate) ?? str(pix.expiresAt)),
  }
}

export const isUnipayPaid = (status: string) => ['PAID', 'APPROVED', 'COMPLETED'].includes(status.toUpperCase())
export const isUnipayConfigured = () => Boolean(process.env.UNIPAY_SECRET_KEY)
export const unipayAuthHeader = (secret: string) => `Basic ${btoa(`x:${secret}`)}`

async function request(path: string, init: RequestInit, credentials?: GatewayCredentials, transactionId?: string) {
  const { resolveCredentials, rememberCredentials } = await import('./gateway-settings.server')
  const selected = credentials ?? await resolveCredentials('unipay', transactionId)
  const secret = selected?.apiKey ?? process.env.UNIPAY_SECRET_KEY
  if (!secret) throw new Error('UniPay não configurada')
  const base = (process.env.UNIPAY_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '')
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: unipayAuthHeader(secret) },
    signal: AbortSignal.timeout(15000),
  })
  const body = await response.json().catch(() => null)
  if (!response.ok || !body || (typeof body.status === 'number' && body.status >= 400)) {
    console.error('[unipay] request failed', response.status, body?.message ?? body?.error)
    if (response.status === 404 && init.method !== 'POST') throw new TransactionNotFoundError('Transação não encontrada na UniPay')
    throw new Error('Falha ao comunicar com a UniPay')
  }
  const tx = normalizeUnipay(body)
  if (!tx.id) throw new Error('Resposta da UniPay sem transação')
  if (init.method === 'POST') await rememberCredentials('unipay', tx.id, { apiKey: secret })
  return tx
}

export type UnipayPixInput = {
  customer: { name: string; email: string; phone: string; cpf: string }
  items: { title: string; unitPriceCents: number; quantity: number }[]
  postbackUrl: string
  externalRef: string
  ip?: string | null
  address?: { zipCode: string; street: string; number: string; complement?: string; neighborhood: string; city: string; state: string }
  metadata?: Record<string, string>
}

export function buildUnipayBody(input: UnipayPixInput) {
  const items = input.items.map((i) => ({ title: i.title.slice(0, 200), unitPrice: i.unitPriceCents, quantity: i.quantity, tangible: true, externalRef: input.externalRef }))
  // UniPay refuses Pix without a delivery address; fee charges use the store's fixed address.
  const a = input.address ?? { zipCode: '74980970', street: 'Rua Principal', number: '100', complement: '', neighborhood: 'Centro', city: 'Aparecida de Goiânia', state: 'GO' }
  const address = { street: a.street, streetNumber: a.number || 'S/N', complement: a.complement ?? '', zipCode: a.zipCode.replace(/\D/g, ''), neighborhood: a.neighborhood, city: a.city, state: a.state, country: 'BR' }
  return {
    amount: items.reduce((s, i) => s + i.unitPrice * i.quantity, 0),
    currency: 'BRL',
    paymentMethod: 'PIX',
    customer: {
      name: input.customer.name,
      email: input.customer.email,
      phone: input.customer.phone.replace(/\D/g, ''),
      document: { number: input.customer.cpf.replace(/\D/g, ''), type: 'CPF' },
      externalRef: input.externalRef,
      address,
    },
    shipping: { fee: 0, address },
    items,
    pix: { expiresInDays: 1 },
    metadata: JSON.stringify({ pedido_interno: input.externalRef, ...(input.metadata ?? {}) }),
    traceable: true,
    ...(input.ip ? { ip: input.ip } : {}),
    ...(input.postbackUrl.startsWith('https://') ? { postbackUrl: input.postbackUrl } : {}),
  }
}

export function createUnipayPix(input: UnipayPixInput, credentials?: GatewayCredentials) {
  return request('/api/user/transactions', { method: 'POST', body: JSON.stringify(buildUnipayBody(input)) }, credentials)
}

export function getUnipayTransaction(id: string) {
  return request(`/api/user/transactions/${encodeURIComponent(id)}`, { method: 'GET' }, undefined, id)
}
