import type { GatewayCredentials } from './gateway-rules'
import { TransactionNotFoundError } from './gateway-errors'

const BASE_URL = 'https://api.invictuspayv2.com.br/api/v1'

export type InvictusTransaction = {
  id: string
  status: string
  amount: number
  paidAt: string | null
  pixCode: string | null
  expiresAt: string | null
}

type Raw = Record<string, any>

const pick = (...values: unknown[]) => values.find((v) => typeof v === 'string' && v.length > 0) as string | undefined

// The docs do not fix the response field names for the Pix code, so read the common shapes.
export function normalizeInvictus(body: Raw): InvictusTransaction {
  const tx: Raw = body?.data?.transaction ?? body?.transaction ?? body?.data ?? body ?? {}
  const pix: Raw = tx.pix ?? tx.pix_data ?? {}
  return {
    id: String(tx.id ?? ''),
    status: String(tx.status ?? ''),
    amount: Number(tx.amount ?? 0),
    paidAt: pick(tx.paid_at, tx.paidAt) ?? null,
    pixCode: pick(pix.qr_code, pix.qrcode, pix.qrCode, pix.copy_paste, pix.copyPaste, pix.emv, pix.payload, pix.code, tx.pix_code, tx.qr_code, tx.qrcode) ?? null,
    expiresAt: pick(pix.expires_at, pix.expiresAt, pix.expiration_date, pix.expirationDate, tx.expires_at) ?? null,
  }
}

export const isInvictusPaid = (status: string) => status.toLowerCase() === 'paid'
export const isInvictusConfigured = () => Boolean(process.env.INVICTUS_API_KEY)

async function request(path: string, init: RequestInit, credentials?: GatewayCredentials, transactionId?: string) {
  const { resolveCredentials, rememberCredentials } = await import('./gateway-settings.server')
  const selected = credentials ?? await resolveCredentials('invictus', transactionId)
  const apiKey = selected?.apiKey ?? process.env.INVICTUS_API_KEY
  if (!apiKey) throw new Error('Invictus Pay não configurada')
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', accept: 'application/json', 'X-Api-Key': apiKey },
    signal: AbortSignal.timeout(15000),
  })
  const body = await response.json().catch(() => null)
  if (!response.ok || !body) {
    console.error('[invictus] request failed', response.status)
    if (response.status === 404 && init.method !== 'POST') throw new TransactionNotFoundError('Transação não encontrada na Invictus Pay')
    throw new Error('Falha ao comunicar com a Invictus Pay')
  }
  const tx = normalizeInvictus(body)
  if (!tx.id) throw new Error('Resposta da Invictus Pay sem transação')
  if (init.method === 'POST') await rememberCredentials('invictus', tx.id, { apiKey })
  return tx
}

export type InvictusPixInput = {
  amountCents: number
  customer: { name: string; email: string; phone: string; cpf: string }
  items: { title: string; unitPriceCents: number; quantity: number; externalRef: string }[]
  postbackUrl: string
}

export function createInvictusPix(input: InvictusPixInput, credentials?: GatewayCredentials) {
  const items = input.items.map((i) => ({ description: i.title.slice(0, 200), quantity: i.quantity, amount: i.unitPriceCents * i.quantity, externalRef: i.externalRef }))
  return request('/transactions', {
    method: 'POST',
    body: JSON.stringify({
      amount: items.reduce((s, i) => s + i.amount, 0),
      paymentMethod: 'pix',
      customer: { name: input.customer.name, email: input.customer.email, document: input.customer.cpf, phone: input.customer.phone },
      items,
      ...(input.postbackUrl.startsWith('https://') ? { postbackUrl: input.postbackUrl } : {}),
      pix: { expirationInSeconds: 1800 },
    }),
  }, credentials)
}

export function getInvictusTransaction(id: string) {
  return request(`/transactions/${encodeURIComponent(id)}`, {}, undefined, id)
}
