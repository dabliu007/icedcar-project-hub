import { createFileRoute } from '@tanstack/react-router'
import { isValidCpf } from '@/lib/checkout'
import { CUSTOMS_FEE } from '@/lib/order-lookup'
import { createInvictusPix, isInvictusConfigured } from '@/lib/invictus'
import { createBlackcatPix, isBlackcatConfigured } from '@/lib/blackcat'

async function record(transactionId: string, orderRef: string, amount: number, name: string, email: string, phone: string, status: string) {
  try {
    const { saveStoreOrder } = await import('@/lib/orders.server')
    await saveStoreOrder({ kind: 'taxa', transaction_id: transactionId, order_ref: orderRef, amount, customer_name: name, email, phone, provider_status: status, items: [{ title: 'Taxa alfandegária', price: amount, quantity: 1 }] })
  } catch { console.error('[taxa] order persistence failed') }
}

const toCents = (value: number) => Math.round(value * 100)
const digits = (value: unknown) => String(value ?? '').replace(/\D/g, '')
const text = (value: unknown, max = 120) => String(value ?? '').trim().slice(0, max)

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

  if (!isBlackcatConfigured() && !isInvictusConfigured()) {
    return Response.json({ error: 'Pagamento indisponível no momento' }, { status: 500 })
  }

  const amount = CUSTOMS_FEE
  const orderRef = `TX${Date.now().toString(36).toUpperCase()}`
  const origin = request.headers.get('origin') ?? new URL(request.url).origin

  const item = { title: 'Entrega Cooler Personalizado', unitPriceCents: toCents(amount), quantity: 1 }
  // Blackcat is primary for the customs fee; Invictus Pay stays as the fallback.
  if (isBlackcatConfigured()) {
    try {
      const tx = await createBlackcatPix({ amountCents: toCents(amount), customer: { name, email, phone, cpf }, items: [item], postbackUrl: `${origin}/api/webhooks/blackcat`, externalRef: orderRef })
      if (tx.pixCode) { await record(`bkc_${tx.id}`, orderRef, amount, name, email, phone, String(tx.status ?? 'pending')); return Response.json({ transactionId: `bkc_${tx.id}`, orderRef, status: tx.status, amount, pixCode: tx.pixCode, expiresAt: tx.expiresAt ?? null }) }
      console.error('[blackcat] taxa transaction without pix code', tx.id, tx.status)
    } catch {
      console.error('[blackcat] taxa pix failed')
    }
    if (!isInvictusConfigured()) return Response.json({ error: 'Não foi possível gerar o Pix agora. Tente novamente.' }, { status: 502 })
  }

  try {
    const tx = await createInvictusPix({
      amountCents: toCents(amount),
      customer: { name, email, phone, cpf },
      items: [{ ...item, externalRef: 'taxa' }],
      postbackUrl: `${origin}/api/webhooks/invictus`,
    })
    if (!tx.pixCode) {
      console.error('[invictus] taxa transaction without pix code', tx.id, tx.status)
      return Response.json({ error: 'O gateway não retornou o código Pix' }, { status: 502 })
    }
    await record(`inv_${tx.id}`, orderRef, amount, name, email, phone, String(tx.status ?? 'pending'))
    return Response.json({
      transactionId: `inv_${tx.id}`,
      orderRef,
      status: tx.status,
      amount,
      pixCode: tx.pixCode,
      expiresAt: tx.expiresAt ?? null,
    })
  } catch (error) {
    console.error('[invictus] taxa pix failed', error)
    return Response.json(
      { error: 'Não foi possível gerar o Pix agora. Tente novamente.' },
      { status: 502 },
    )
  }
}

export const Route = createFileRoute('/api/taxa')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
