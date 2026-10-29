import type { GatewayCredentials } from './gateway-rules'

const BASE_URL = 'https://api-gateway.umbrellapag.com/api'
const USER_AGENT = 'UMBRELLAB2B/1.0'

export class UmbrellaError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message)
  }
}

async function umbrellaRequest<T>(path: string, init: RequestInit = {}, credentials?: GatewayCredentials, transactionId?: string): Promise<T> {
  const { resolveCredentials, rememberCredentials } = await import('./gateway-settings.server')
  const selected = credentials ?? await resolveCredentials('umbrella', transactionId)
  const apiKey = selected?.apiKey ?? process.env.UMBRELLA_API_KEY
  if (!apiKey) throw new UmbrellaError('UMBRELLA_API_KEY não configurada', 500)

  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'User-Agent': USER_AGENT,
      ...init.headers,
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  })

  const body = await response.json().catch(() => null)
  if (!response.ok || !body?.data) {
    console.error('[pix] provider request failed', response.status)
    throw new UmbrellaError('Falha ao comunicar com o gateway', response.status || 502)
  }
  if (init.method === 'POST') await rememberCredentials('umbrella', body.data.id, { apiKey })
  return body.data as T
}

export type UmbrellaTransaction = {
  id: string
  status: string
  amount: number
  paidAt: string | null
  qrCode?: string | null
  pix?: { qrcode?: string; qrCode?: string; copyPaste?: string; expirationDate?: string } | null
}

export type PixTransactionInput = {
  amountCents: number
  customer: {
    name: string
    email: string
    phone: string
    cpf: string
    address: {
      street: string
      streetNumber: string
      complement: string
      zipCode: string
      neighborhood: string
      city: string
      state: string
    }
  }
  shippingFeeCents: number
  items: { title: string; unitPriceCents: number; quantity: number; externalRef: string }[]
  postbackUrl: string
  ip: string
  orderRef: string
  tracking?: Record<string, string>
}

export function createPixTransaction(input: PixTransactionInput, credentials?: GatewayCredentials) {
  const address = { ...input.customer.address, country: 'BR' }
  return umbrellaRequest<UmbrellaTransaction>('/user/transactions', {
    method: 'POST',
    body: JSON.stringify({
      amount: input.amountCents,
      currency: 'BRL',
      paymentMethod: 'PIX',
      installments: 1,
      customer: {
        name: input.customer.name,
        email: input.customer.email,
        phone: input.customer.phone,
        document: { number: input.customer.cpf, type: 'CPF' },
        externalRef: input.orderRef,
        address,
      },
      shipping: { fee: input.shippingFeeCents, address },
      items: input.items.map((item) => ({
        title: item.title,
        unitPrice: item.unitPriceCents,
        quantity: item.quantity,
        tangible: true,
        externalRef: item.externalRef,
      })),
      pix: { expiresInDays: 1 },
      postbackUrl: input.postbackUrl,
      metadata: JSON.stringify({ orderRef: input.orderRef, ...(input.tracking ?? {}) }),
      traceable: true,
      ip: input.ip,
    }),
  }, credentials)
}

export function getTransaction(id: string) {
  return umbrellaRequest<UmbrellaTransaction>(`/user/transactions/${encodeURIComponent(id)}`, {}, undefined, id)
}

export function extractPixCode(tx: UmbrellaTransaction) {
  return tx.pix?.qrcode ?? tx.pix?.qrCode ?? tx.pix?.copyPaste ?? tx.qrCode ?? null
}

export function isPaidStatus(status: string) {
  return ['PAID', 'APPROVED', 'AUTHORIZED'].includes(status.toUpperCase())
}
