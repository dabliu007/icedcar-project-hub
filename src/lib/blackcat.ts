import type { GatewayCredentials } from './gateway-rules'
import { TransactionNotFoundError } from './gateway-errors'

const DEFAULT_BASE_URL = 'https://api.blackcatoficial.com/api'

export type BlackcatTransaction = {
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

export function normalizeBlackcat(body: Raw): BlackcatTransaction {
  const tx: Raw = body?.data ?? body ?? {}
  const pd: Raw = tx.paymentData ?? {}
  const pix: Raw = tx.pix ?? {}
  return {
    id: String(tx.transactionId ?? tx.id ?? ''),
    status: String(tx.status ?? ''),
    amount: Number(tx.amount ?? 0),
    paidAt: str(tx.paidAt),
    pixCode: str(pd.copyPaste) ?? str(pix.emv) ?? str(pd.qrCode),
    expiresAt: validDate(str(pd.expiresAt) ?? str(pix.expiresAt)),
  }
}

export const isBlackcatPaid = (status: string) => status.toUpperCase() === 'PAID'
export const isBlackcatConfigured = () => Boolean(process.env.BLACKCAT_API_KEY)

async function request(path: string, init: RequestInit, credentials?: GatewayCredentials, transactionId?: string) {
  const { resolveCredentials, rememberCredentials } = await import('./gateway-settings.server')
  const selected = credentials ?? await resolveCredentials('blackcat', transactionId)
  const apiKey = selected?.apiKey ?? process.env.BLACKCAT_API_KEY
  if (!apiKey) throw new Error('Blackcat não configurada')
  const response = await fetch(`${(process.env.BLACKCAT_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '')}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', accept: 'application/json', 'X-API-Key': apiKey },
    signal: AbortSignal.timeout(15000),
  })
  const body = await response.json().catch(() => null)
  if (!response.ok || !body || body.success === false) {
    console.error('[blackcat] request failed', response.status, body?.error ?? body?.message)
    if (response.status === 404 && init.method !== 'POST') throw new TransactionNotFoundError('Transação não encontrada na Blackcat')
    throw new Error('Falha ao comunicar com a Blackcat')
  }
  const tx = normalizeBlackcat(body)
  if (!tx.id) throw new Error('Resposta da Blackcat sem transação')
  if (init.method === 'POST') await rememberCredentials('blackcat', tx.id, { apiKey })
  return tx
}

export type BlackcatPixInput = {
  amountCents: number
  customer: { name: string; email: string; phone: string; cpf: string }
  items: { title: string; unitPriceCents: number; quantity: number }[]
  postbackUrl: string
  externalRef: string
  utm?: Record<string, string>
  originToken?: string
}

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']

export function createBlackcatPix(input: BlackcatPixInput, credentials?: GatewayCredentials) {
  const items = input.items.map((i) => ({ title: i.title.slice(0, 200), unitPrice: i.unitPriceCents, quantity: i.quantity, tangible: false }))
  const utm = Object.fromEntries(UTM_KEYS.filter((k) => input.utm?.[k]).map((k) => [k, String(input.utm![k]).slice(0, 200)]))
  return request('/sales/create-sale', {
    method: 'POST',
    body: JSON.stringify({
      amount: items.reduce((s, i) => s + i.unitPrice * i.quantity, 0),
      currency: 'BRL',
      paymentMethod: 'pix',
      items,
      customer: { name: input.customer.name, email: input.customer.email, phone: input.customer.phone, document: { number: input.customer.cpf, type: 'cpf' } },
      pix: { expiresInDays: 1 },
      externalRef: input.externalRef,
      ...(input.originToken ? { originToken: input.originToken } : {}),
      ...(input.postbackUrl.startsWith('https://') ? { postbackUrl: input.postbackUrl } : {}),
      ...utm,
    }),
  }, credentials)
}

export function getBlackcatTransaction(id: string) {
  return request(`/sales/${encodeURIComponent(id)}/status`, {}, undefined, id)
}
