import type { GatewayCredentials } from './gateway-rules'

const BASE_URL = 'https://api.syncpayments.com.br/api/partner/v1'

export class SyncPayError extends Error {
  constructor(message: string, public status: number) { super(message) }
}

export type SyncPayTransaction = { reference_id: string; status: string; amount: number; transaction_date: string; pix_code?: string | null }

// Only resolved token strings are cached (never promises): tokens last 1h and SyncPay asks not to regenerate early.
const tokens = new Map<string, { token: string; expiresAt: number }>()

async function getToken(clientId: string, clientSecret: string) {
  const cached = tokens.get(clientId)
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.token
  const response = await fetch(`${BASE_URL}/auth-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret }),
    signal: AbortSignal.timeout(15000),
  })
  const body = await response.json().catch(() => null)
  if (!response.ok || !body?.access_token) {
    console.error('[syncpay] auth failed', response.status)
    throw new SyncPayError('Falha ao autenticar no gateway', response.status || 502)
  }
  tokens.set(clientId, { token: body.access_token, expiresAt: Date.now() + Number(body.expires_in ?? 3600) * 1000 })
  return body.access_token as string
}

async function resolve(credentials?: GatewayCredentials, transactionId?: string) {
  const { resolveCredentials } = await import('./gateway-settings.server')
  const selected = credentials ?? await resolveCredentials('syncpay', transactionId)
  const clientId = selected?.publicKey ?? process.env.SYNCPAY_CLIENT_ID
  const clientSecret = selected?.secretKey ?? process.env.SYNCPAY_CLIENT_SECRET
  if (!clientId || !clientSecret) throw new SyncPayError('Chaves da Sync Pay não configuradas', 500)
  return { clientId, clientSecret }
}

export type SyncPayPixInput = { amountCents: number; customer: { name: string; email: string; phone: string; cpf: string }; webhookUrl: string; description: string }

export async function createSyncPayPix(input: SyncPayPixInput, credentials?: GatewayCredentials) {
  const { clientId, clientSecret } = await resolve(credentials)
  const token = await getToken(clientId, clientSecret)
  const response = await fetch(`${BASE_URL}/cash-in`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      amount: input.amountCents / 100,
      description: input.description,
      webhook_url: input.webhookUrl,
      client: { name: input.customer.name, document: input.customer.cpf, email: input.customer.email, phone: input.customer.phone },
    }),
    signal: AbortSignal.timeout(15000),
  })
  const body = await response.json().catch(() => null)
  if (!response.ok || !body?.identifier || !body?.pix_code) {
    console.error('[syncpay] cash-in failed', response.status, JSON.stringify(body)?.slice(0, 300))
    throw new SyncPayError('Falha ao comunicar com o gateway', response.status || 502)
  }
  const { rememberCredentials } = await import('./gateway-settings.server')
  await rememberCredentials('syncpay', String(body.identifier), { publicKey: clientId, secretKey: clientSecret })
  return { identifier: String(body.identifier), pixCode: String(body.pix_code) }
}

// SyncPay allows at most 5 status lookups per transaction, so only the webhook calls this.
export async function getSyncPayTransaction(id: string) {
  const { clientId, clientSecret } = await resolve(undefined, id)
  const token = await getToken(clientId, clientSecret)
  const response = await fetch(`${BASE_URL}/transaction/${encodeURIComponent(id)}`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(15000),
  })
  const body = await response.json().catch(() => null)
  if (!response.ok || !body?.data?.status) throw new SyncPayError('Falha ao consultar o gateway', response.status || 502)
  return body.data as SyncPayTransaction
}

export function isSyncPayPaid(status: string) {
  return String(status).toLowerCase() === 'completed'
}
