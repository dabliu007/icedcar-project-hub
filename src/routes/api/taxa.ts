import { createFileRoute } from '@tanstack/react-router'
import { isValidCpf } from '@/lib/checkout'
import { CUSTOMS_FEE } from '@/lib/order-lookup'
import { AssetPayError, createAssetPayPix, isAssetPayConfigured } from '@/lib/assetpay'
import { CodefyError, createCodefyPix, isCodefyConfigured } from '@/lib/codefy'
import { UmbrellaError, createPixTransaction, extractPixCode } from '@/lib/umbrella'

const toCents = (value: number) => Math.round(value * 100)
const digits = (value: unknown) => String(value ?? '').replace(/\D/g, '')
const text = (value: unknown, max = 120) => String(value ?? '').trim().slice(0, max)

const DEFAULT_ADDRESS = {
  street: 'Porto de Navegantes',
  number: 'S/N',
  complement: '',
  neighborhood: 'Centro',
  city: 'Navegantes',
  state: 'SC',
  zipCode: '88370000',
}

async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  if (!body) return Response.json({ error: 'Requisição inválida' }, { status: 400 })

  const cpf = digits(body.cpf)
  const name = text(body.name)
  const email = text(body.email)
  const phone = digits(body.phone)

  if (
    !isValidCpf(cpf) ||
    name.split(/\s+/).length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    phone.length < 10
  ) {
    return Response.json({ error: 'Dados do cliente inválidos' }, { status: 400 })
  }

  const amount = CUSTOMS_FEE
  const orderRef = `TX${Date.now().toString(36).toUpperCase()}`
  const origin = request.headers.get('origin') ?? new URL(request.url).origin
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1'

  if (isAssetPayConfigured()) {
    try {
      const tx = await createAssetPayPix({
        amountCents: toCents(amount),
        customer: { name, email, phone, cpf },
        address: DEFAULT_ADDRESS,
        items: [{ title: 'Taxa de liberação alfandegária', unitPriceCents: toCents(amount), quantity: 1, externalRef: 'taxa' }],
        postbackUrl: `${origin}/api/webhooks/assetpay`,
        ip,
        orderRef,
      })
      if (tx.pix?.qrcode) {
        return Response.json({
          transactionId: `asp_${tx.id}`,
          orderRef,
          status: tx.status,
          amount,
          pixCode: tx.pix.qrcode,
          expiresAt: tx.pix.expirationDate ?? null,
        })
      }
      console.error('[assetpay] transaction without pix code', tx.id, tx.status)
    } catch (error) {
      console.error('[assetpay] falling back to codefy', error instanceof AssetPayError ? error.message : error)
    }
  }

  if (isCodefyConfigured()) {
    try {
      const tx = await createCodefyPix({
        amount,
        description: 'Taxa de liberação alfandegária',
        originUrl: origin,
        externalId: orderRef,
        callbackUrl: `${origin}/api/webhooks/codefy`,
        customer: {
          name,
          email,
          phone,
          cpf,
          address: {
            street: DEFAULT_ADDRESS.street,
            number: DEFAULT_ADDRESS.number,
            complement: '',
            neighborhood: DEFAULT_ADDRESS.neighborhood,
            city: DEFAULT_ADDRESS.city,
            state: DEFAULT_ADDRESS.state,
            zip: DEFAULT_ADDRESS.zipCode,
          },
        },
      })
      if (tx.pix_code) {
        return Response.json({
          transactionId: `cfy_${tx.id}`,
          orderRef,
          status: tx.status,
          amount,
          pixCode: tx.pix_code,
          expiresAt: tx.expires_at ?? null,
        })
      }
      console.error('[codefy] transaction without pix code', tx.id, tx.status)
    } catch (error) {
      console.error('[codefy] falling back to umbrella', error instanceof CodefyError ? error.message : error)
    }
  }

  try {
    const tx = await createPixTransaction({
      amountCents: toCents(amount),
      shippingFeeCents: 0,
      customer: {
        name,
        email,
        phone,
        cpf,
        address: {
          street: DEFAULT_ADDRESS.street,
          streetNumber: DEFAULT_ADDRESS.number,
          complement: '',
          zipCode: DEFAULT_ADDRESS.zipCode,
          neighborhood: DEFAULT_ADDRESS.neighborhood,
          city: DEFAULT_ADDRESS.city,
          state: DEFAULT_ADDRESS.state,
        },
      },
      items: [{ title: 'Taxa de liberação alfandegária', unitPriceCents: toCents(amount), quantity: 1, externalRef: 'taxa' }],
      postbackUrl: `${origin}/api/webhooks/umbrella`,
      ip,
      orderRef,
    })
    const pixCode = extractPixCode(tx)
    if (!pixCode) {
      console.error('[umbrella] transaction without pix code', tx.id, tx.status)
      return Response.json({ error: 'O gateway não retornou o código Pix' }, { status: 502 })
    }
    return Response.json({
      transactionId: `umb_${tx.id}`,
      orderRef,
      status: tx.status,
      amount,
      pixCode,
      expiresAt: tx.pix?.expirationDate ?? null,
    })
  } catch (error) {
    const status = error instanceof UmbrellaError ? error.status : 502
    return Response.json(
      { error: 'Não foi possível gerar o Pix agora. Tente novamente.' },
      { status: status >= 500 ? 502 : 400 },
    )
  }
}

export const Route = createFileRoute('/api/taxa')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
