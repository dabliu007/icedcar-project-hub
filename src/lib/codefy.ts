
const BASE_URL = 'https://usecodefy.com/api/v1/gateway'

export class CodefyError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message)
  }
}

export function isCodefyConfigured() {
  return Boolean(process.env.CODEFY_PUBLIC_KEY && process.env.CODEFY_SECRET_KEY)
}

async function codefyRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const publicKey = process.env.CODEFY_PUBLIC_KEY
  const secretKey = process.env.CODEFY_SECRET_KEY
  if (!publicKey || !secretKey) throw new CodefyError('Chaves da Codefy não configuradas', 500)

  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'x-public-key': publicKey,
      'x-secret-key': secretKey,
      ...init.headers,
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(20000),
  })

  const body = await response.json().catch(() => null)
  if (!response.ok || !body?.transaction) {
    console.error('[codefy] request failed', path, response.status, body?.error ?? body?.message ?? body)
    throw new CodefyError(body?.message ?? 'Falha ao comunicar com a Codefy', response.status || 502)
  }
  return body.transaction as T
}

export type CodefyTransaction = {
  id: string
  external_id?: string | null
  status: 'pending' | 'paid' | 'expired' | 'refunded' | string
  amount: number | string
  pix_code?: string | null
  qr_code_url?: string | null
  expires_at?: string | null
  paid_at?: string | null
}

export type CodefyPixInput = {
  amount: number
  description: string
  originUrl: string
  externalId: string
  callbackUrl: string
  customer: {
    name: string
    email: string
    phone: string
    cpf: string
    address: {
      street: string
      number: string
      complement: string
      neighborhood: string
      city: string
      state: string
      zip: string
    }
  }
  trackingParameters?: Record<string, string>
}

export function createCodefyPix(input: CodefyPixInput) {
  return codefyRequest<CodefyTransaction>('/pix/receive', {
    method: 'POST',
    body: JSON.stringify({
      amount: input.amount,
      description: input.description,
      origin_url: input.originUrl,
      external_id: input.externalId,
      callbackUrl: input.callbackUrl,
      customer: input.customer,
      // Codefy reads attribution from top-level fields, not trackingParameters.
      ...Object.fromEntries(
        ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id',
          'src', 'sck', 'fbclid', 'gclid', 'gbraid', 'wbraid', 'ttclid', 'msclkid',
          'landing_page', 'referrer', 'origem']
          .filter((key) => typeof input.trackingParameters?.[key] === 'string' && input.trackingParameters[key].trim())
          .map((key) => [key, input.trackingParameters?.[key]?.trim().slice(0, 200)]),
      ),
    }),
  })
}

export function getCodefyTransaction(id: string) {
  return codefyRequest<CodefyTransaction>(`/transactions/${encodeURIComponent(id)}`)
}
