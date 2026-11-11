import type { GatewayCredentials } from './gateway-rules'
import { TransactionNotFoundError } from './gateway-errors'

// Mangofy Checkout API v1: "Authorization: API_KEY" + "Store-Code" headers, amounts in cents.
const DEFAULT_BASE_URL = 'https://checkout.mangofy.com.br'

export type MangofyTransaction = { id: string; status: string; amount: number; paidAt: string | null; pixCode: string | null; expiresAt: string | null }
type Raw = Record<string, any>
const str = (v: unknown) => (typeof v === 'string' && v.length > 0 ? v : null)
// Mangofy returns "YYYY-MM-DD HH:mm:ss" in Brasília time.
const toIso = (v: string | null) => {
  if (!v) return null
  const m = /^(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d:\d\d)$/.exec(v)
  const iso = m ? `${m[1]}T${m[2]}-03:00` : v
  return Number.isNaN(Date.parse(iso)) ? null : new Date(iso).toISOString()
}

export function normalizeMangofy(body: Raw): MangofyTransaction {
  const tx: Raw = body?.data ?? body ?? {}
  const pix: Raw = tx.pix ?? {}
  return {
    id: String(tx.payment_code ?? ''),
    status: String(tx.payment_status ?? ''),
    amount: Number(tx.payment_amount ?? 0),
    paidAt: toIso(str(tx.approved_at)),
    pixCode: str(pix.pix_qrcode_text),
    expiresAt: toIso(str(pix.pix_expires_at) ?? str(tx.expires_at)),
  }
}

export const isMangofyPaid = (status: string) => status.toLowerCase() === 'approved'
export const isMangofyConfigured = () => Boolean(process.env.MANGOFY_API_KEY && process.env.MANGOFY_STORE_CODE)

async function request(path: string, init: RequestInit, credentials?: GatewayCredentials, transactionId?: string) {
  const { resolveCredentials, rememberCredentials } = await import('./gateway-settings.server')
  const selected = credentials ?? await resolveCredentials('mangofy', transactionId)
  const apiKey = selected?.secretKey ?? process.env.MANGOFY_API_KEY
  const storeCode = selected?.publicKey ?? process.env.MANGOFY_STORE_CODE
  if (!apiKey || !storeCode) throw new Error('Mangofy não configurada')
  const base = (process.env.MANGOFY_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '')
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: apiKey, 'Store-Code': storeCode },
    signal: AbortSignal.timeout(15000),
  })
  const body = await response.json().catch(() => null)
  if (!response.ok || !body) {
    console.error('[mangofy] request failed', response.status, body?.message ?? body?.error)
    if (response.status === 404 && init.method !== 'POST') throw new TransactionNotFoundError('Transação não encontrada na Mangofy')
    throw new Error('Falha ao comunicar com a Mangofy')
  }
  const tx = normalizeMangofy(body)
  if (!tx.id) throw new Error('Resposta da Mangofy sem transação')
  if (init.method === 'POST') await rememberCredentials('mangofy', tx.id, { publicKey: storeCode, secretKey: apiKey })
  return tx
}

export type MangofyPixInput = {
  customer: { name: string; email: string; phone: string; cpf: string }
  items: { title: string; unitPriceCents: number; quantity: number }[]
  shippingCents?: number
  postbackUrl: string
  externalRef: string
  ip?: string | null
  metadata?: Record<string, string>
}

export function buildMangofyBody(input: MangofyPixInput) {
  const items = input.items.map((i, n) => ({ code: `${input.externalRef}-${n + 1}`, name: i.title.slice(0, 200), amount: i.unitPriceCents, total: i.unitPriceCents * i.quantity, quantity: i.quantity }))
  const shipping = Math.max(0, input.shippingCents ?? 0)
  return {
    external_code: input.externalRef.slice(0, 100),
    payment_method: 'pix',
    payment_format: 'regular',
    installments: 1,
    // Exact cents: products plus shipping, never rounded.
    payment_amount: items.reduce((s, i) => s + i.total, 0) + shipping,
    shipping_amount: shipping,
    postback_url: input.postbackUrl,
    items,
    customer: {
      name: input.customer.name,
      email: input.customer.email,
      document: input.customer.cpf.replace(/\D/g, ''),
      phone: input.customer.phone.replace(/\D/g, ''),
      ...(input.ip ? { ip: input.ip } : {}),
    },
    pix: { expires_in_days: 1 },
    extra: { metadata: { pedido_interno: input.externalRef, ...(input.metadata ?? {}) } },
  }
}

export function createMangofyPix(input: MangofyPixInput, credentials?: GatewayCredentials) {
  return request('/api/v1/payment', { method: 'POST', body: JSON.stringify(buildMangofyBody(input)) }, credentials)
}

export function getMangofyTransaction(id: string) {
  return request(`/api/v1/payment/${encodeURIComponent(id)}`, { method: 'GET' }, undefined, id)
}
