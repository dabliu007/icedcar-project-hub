import { createFileRoute } from '@tanstack/react-router'
import { isValidCpf } from '@/lib/checkout'
import { CUSTOMS_FEE } from '@/lib/order-lookup'
import { AssetPayError, createAssetPayPix, isAssetPayConfigured } from '@/lib/assetpay'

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
  const rand = Math.floor(Math.random() * 1e8).toString().padStart(8, '0')
  const email = `cliente${rand}@gmail.com`
  const phone = `119${rand}`

  if (
    !isValidCpf(cpf) ||
    name.split(/\s+/).length < 2
  ) {
    return Response.json({ error: 'Dados do cliente inválidos' }, { status: 400 })
  }

  if (!isAssetPayConfigured()) {
    return Response.json({ error: 'Pagamento indisponível no momento' }, { status: 500 })
  }

  const amount = CUSTOMS_FEE
  const orderRef = `TX${Date.now().toString(36).toUpperCase()}`
  const origin = request.headers.get('origin') ?? new URL(request.url).origin
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1'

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
    if (!tx.pix?.qrcode) {
      console.error('[assetpay] transaction without pix code', tx.id, tx.status)
      return Response.json({ error: 'O gateway não retornou o código Pix' }, { status: 502 })
    }
    return Response.json({
      transactionId: `asp_${tx.id}`,
      orderRef,
      status: tx.status,
      amount,
      pixCode: tx.pix.qrcode,
      expiresAt: tx.pix.expirationDate ?? null,
    })
  } catch (error) {
    const status = error instanceof AssetPayError ? error.status : 502
    return Response.json(
      { error: 'Não foi possível gerar o Pix agora. Tente novamente.' },
      { status: status >= 500 ? 502 : 400 },
    )
  }
}

export const Route = createFileRoute('/api/taxa')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
