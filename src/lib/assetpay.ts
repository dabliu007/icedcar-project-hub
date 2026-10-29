import type { GatewayCredentials } from './gateway-rules'
const BASE_URL = 'https://api.assetpay.com.br/api/v1'

export class AssetPayError extends Error {
  constructor(message: string, public status: number) {
    super(message)
  }
}

export function isAssetPayConfigured() {
  return Boolean(process.env.ASSETPAY_SECRET_KEY && process.env.ASSETPAY_PUBLIC_KEY)
}

async function assetPayRequest<T>(path: string, init: RequestInit = {}, credentials?: GatewayCredentials, transactionId?: string): Promise<T> {
  const { resolveCredentials, rememberCredentials } = await import('./gateway-settings.server')
  const selected = credentials ?? await resolveCredentials('assetpay', transactionId)
  const secret = selected?.secretKey ?? process.env.ASSETPAY_SECRET_KEY
  const pub = selected?.publicKey ?? process.env.ASSETPAY_PUBLIC_KEY
  if (!secret || !pub) throw new AssetPayError('Chaves da Asset Pay não configuradas', 500)

  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    signal: AbortSignal.timeout(15000),
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Basic ${btoa(`${secret}:${pub}`)}`,
      ...init.headers,
    },
  })
  const body = await response.json().catch(() => null)
  if (!response.ok || !body?.id) {
    console.error('[pix] provider request failed', response.status)
    throw new AssetPayError('Falha ao comunicar com a Asset Pay', response.status || 502)
  }
  if (init.method === 'POST') await rememberCredentials('assetpay', body.id, { secretKey: secret, publicKey: pub })
  return body as T
}

export type AssetPayTransaction = {
  id: string
  amount: number
  status: string
  paidAt?: string | null
  externalRef?: string
  pix?: { qrcode?: string; qrcodeUrl?: string; expirationDate?: string } | null
}

export type AssetPayPixInput = {
  amountCents: number
  customer: { name: string; email: string; phone: string; cpf: string }
  address: { zipCode: string; street: string; number: string; complement: string; neighborhood: string; city: string; state: string }
  items: { title: string; unitPriceCents: number; quantity: number; externalRef: string }[]
  postbackUrl: string
  ip: string
  orderRef: string
  tracking?: Record<string, string>
}

export function createAssetPayPix(input: AssetPayPixInput, credentials?: GatewayCredentials) {
  return assetPayRequest<AssetPayTransaction>('/transactions', {
    method: 'POST',
    body: JSON.stringify({
      amount: input.amountCents,
      paymentMethod: 'PIX',
      postbackUrl: input.postbackUrl,
      externalRef: input.orderRef,
      ip: input.ip,
      customer: {
        ip: input.ip,
        name: input.customer.name,
        email: input.customer.email,
        phone: input.customer.phone,
        document: { type: 'CPF', number: input.customer.cpf },
      },
      address: { ...input.address, country: 'Brasil' },
      items: input.items.map((i) => ({
        title: i.title,
        unitPrice: i.unitPriceCents,
        quantity: i.quantity,
        type: 'physical',
        externalRef: i.externalRef,
      })),
      metadata: { orderRef: input.orderRef, ...(input.tracking ?? {}) },
      pix: { expiresInDays: 1 },
    }),
  }, credentials)
}

export function getAssetPayTransaction(id: string) {
  return assetPayRequest<AssetPayTransaction>(`/transactions/${encodeURIComponent(id)}`, {}, undefined, id)
}

export const isAssetPayPaid = (status: string) => String(status).toLowerCase() === 'paid'
