import { createFileRoute } from '@tanstack/react-router'
import { isValidCpf } from '@/lib/checkout'
import { CUSTOMS_FEE, NF_FEE } from '@/lib/order-lookup'
import { createInvictusPix, isInvictusConfigured } from '@/lib/invictus'
import { createBlackcatPix, isBlackcatConfigured } from '@/lib/blackcat'
import { createPixTransaction, extractPixCode } from '@/lib/umbrella'
import { resolveCredentials } from '@/lib/gateway-settings.server'
import { createCodefyPix, isCodefyConfigured } from '@/lib/codefy'

async function record(label: string, transactionId: string, orderRef: string, amount: number, name: string, email: string, phone: string, status: string, pixCode: string, feeCpfHash: string | null, cpf: string) {
  try {
    const { saveStoreOrder } = await import('@/lib/orders.server')
    await saveStoreOrder({ kind: 'taxa', cpf_hash: feeCpfHash, customer_cpf: cpf || null, transaction_id: transactionId, order_ref: orderRef, amount, customer_name: name, email, phone, provider_status: status, pix_code: pixCode, items: [{ title: label, price: amount, quantity: 1 }] })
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

  if (!process.env.VENUSPAY_SECRET_KEY && !isCodefyConfigured() && !process.env.UMBRELLA_API_KEY && !isBlackcatConfigured() && !isInvictusConfigured()) {
    return Response.json({ error: 'Pagamento indisponível no momento' }, { status: 500 })
  }

  const isNf = body.kind === 'nf'
  let feeCpfHash: string | null = null
  // A CPF that already paid the customs fee is never charged again.
  if (!isNf) {
    try {
      const { hashCpf, lookupCpfTracking } = await import('@/lib/cpf-hash.server')
      feeCpfHash = await hashCpf(cpf)
      if ((await lookupCpfTracking(cpf, name)).feePaidAt) return Response.json({ error: 'A taxa aduaneira deste CPF já foi paga.', alreadyPaid: true }, { status: 409 })
    } catch { console.error('[taxa] cpf check failed') }
  }
  const amount = isNf ? NF_FEE : CUSTOMS_FEE
  const label = isNf ? 'Taxa de emissão NF de importação' : 'Taxa alfandegária'
  const orderRef = `${isNf ? 'NF' : 'TX'}${Date.now().toString(36).toUpperCase()}`
  const origin = request.headers.get('origin') ?? new URL(request.url).origin

  const item = { title: 'Entrega Cooler Personalizado', unitPriceCents: toCents(amount), quantity: 1 }
  // Mangofy handles the fees when it is selected as the main provider.
  try {
    const { getGatewayPriority } = await import('@/lib/gateway-settings.server')
    if ((await getGatewayPriority())[0] === 'mangofy') {
      const { createMangofyPix, isMangofyConfigured } = await import('@/lib/mangofy')
      const credentials = await resolveCredentials('mangofy')
      if (credentials || isMangofyConfigured()) {
        const tx = await createMangofyPix({ customer: { name, email, phone, cpf }, items: [item], postbackUrl: `${origin}/api/webhooks/mangofy`, externalRef: orderRef, ip: request.headers.get('cf-connecting-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '127.0.0.1', metadata: { tipo: isNf ? 'nf' : 'taxa' } }, credentials)
        if (tx.pixCode) {
          await record(label, `mgf_${tx.id}`, orderRef, amount, name, email, phone, tx.status, tx.pixCode, feeCpfHash, cpf)
          return Response.json({ transactionId: `mgf_${tx.id}`, orderRef, amount, status: tx.status, pixCode: tx.pixCode, expiresAt: tx.expiresAt })
        }
      }
    }
  } catch { console.error('[mangofy] taxa pix failed') }
  // UniPay handles the fees when it is selected as the main provider.
  try {
    const { getGatewayPriority } = await import('@/lib/gateway-settings.server')
    if ((await getGatewayPriority())[0] === 'unipay') {
      const { createUnipayPix, isUnipayConfigured } = await import('@/lib/unipay')
      const credentials = await resolveCredentials('unipay')
      if (credentials || isUnipayConfigured()) {
        const tx = await createUnipayPix({ customer: { name, email, phone, cpf }, items: [item], postbackUrl: `${origin}/api/webhooks/unipay`, externalRef: orderRef, metadata: { tipo: isNf ? 'nf' : 'taxa' } }, credentials)
        if (tx.pixCode) {
          await record(label, `unp_${tx.id}`, orderRef, amount, name, email, phone, tx.status, tx.pixCode, feeCpfHash, cpf)
          return Response.json({ transactionId: `unp_${tx.id}`, orderRef, amount, status: tx.status, pixCode: tx.pixCode, expiresAt: tx.expiresAt })
        }
      }
    }
  } catch { console.error('[unipay] taxa pix failed') }
  // VenusPay fees are enabled when it is selected as the main provider.
  if (process.env.VENUSPAY_SECRET_KEY) {
    try {
      const { getGatewayPriority } = await import('@/lib/gateway-settings.server')
      if ((await getGatewayPriority())[0] === 'venuspay') {
        const { createVenusPayPix } = await import('@/lib/venuspay.server')
        const tx = await createVenusPayPix({ amount, name, email, document: cpf,
          description: 'Entrega Cooler Personalizado', metadata: { pedido_interno: orderRef, tipo: isNf ? 'nf' : 'taxa' } })
        await record(label, `vnp_${tx.id}`, orderRef, amount, name, email, phone, tx.status, tx.pixCode, feeCpfHash, cpf)
        return Response.json({ transactionId: `vnp_${tx.id}`, orderRef, amount, status: tx.status,
          pixCode: tx.pixCode, qrCodeBase64: tx.qrCodeBase64, expiresAt: tx.expiresAt })
      }
    } catch { console.error('[venuspay] taxa pix failed') }
  }
  // Codefy is primary for the customs/NF fees; Invictus Pay, Blackcat and Umbrella stay as fallbacks.
  try {
    const credentials = await resolveCredentials('codefy')
    if (credentials || isCodefyConfigured()) {
      const tx = await createCodefyPix({
        amount,
        description: 'Entrega Cooler Personalizado',
        originUrl: origin,
        externalId: orderRef,
        callbackUrl: `${origin}/api/webhooks/codefy`,
        customer: { name, email, phone, cpf, address: { street: 'Rua Principal', number: '100', complement: '', neighborhood: 'Centro', city: 'Aparecida de Goiânia', state: 'GO', zip: '74980970' } },
      }, credentials)
      if (tx.pix_code) { await record(label, `cfy_${tx.id}`, orderRef, amount, name, email, phone, String(tx.status ?? 'pending'), tx.pix_code, feeCpfHash, cpf); return Response.json({ transactionId: `cfy_${tx.id}`, orderRef, status: tx.status, amount, pixCode: tx.pix_code, expiresAt: tx.expires_at ?? null }) }
      console.error('[codefy] taxa transaction without pix code', tx.id, tx.status)
    }
  } catch {
    console.error('[codefy] taxa pix failed')
  }

  if (isInvictusConfigured()) {
    try {
      const tx = await createInvictusPix({
        amountCents: toCents(amount),
        customer: { name, email, phone, cpf },
        items: [{ ...item, externalRef: 'taxa' }],
        postbackUrl: `${origin}/api/webhooks/invictus`,
      })
      if (tx.pixCode) {
        await record(label, `inv_${tx.id}`, orderRef, amount, name, email, phone, String(tx.status ?? 'pending'), tx.pixCode, feeCpfHash, cpf)
        return Response.json({ transactionId: `inv_${tx.id}`, orderRef, status: tx.status, amount, pixCode: tx.pixCode, expiresAt: tx.expiresAt ?? null })
      }
      console.error('[invictus] taxa transaction without pix code', tx.id, tx.status)
    } catch (error) {
      console.error('[invictus] taxa pix failed', error)
    }
  }

  if (isBlackcatConfigured()) {
    try {
      const tx = await createBlackcatPix({ amountCents: toCents(amount), customer: { name, email, phone, cpf }, items: [item], postbackUrl: `${origin}/api/webhooks/blackcat`, externalRef: orderRef })
      if (tx.pixCode) { await record(label, `bkc_${tx.id}`, orderRef, amount, name, email, phone, String(tx.status ?? 'pending'), tx.pixCode, feeCpfHash, cpf); return Response.json({ transactionId: `bkc_${tx.id}`, orderRef, status: tx.status, amount, pixCode: tx.pixCode, expiresAt: tx.expiresAt ?? null }) }
      console.error('[blackcat] taxa transaction without pix code', tx.id, tx.status)
    } catch {
      console.error('[blackcat] taxa pix failed')
    }
  }
  try {
    const credentials = await resolveCredentials('umbrella')
    if (credentials || process.env.UMBRELLA_API_KEY) {
      const ip = request.headers.get('cf-connecting-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '127.0.0.1'
      const tx = await createPixTransaction({
        amountCents: toCents(amount),
        shippingFeeCents: 0,
        customer: { name, email, phone, cpf, address: { street: 'Rua Principal', streetNumber: '100', complement: '', zipCode: '74980970', neighborhood: 'Centro', city: 'Aparecida de Goiânia', state: 'GO' } },
        items: [{ ...item, externalRef: 'taxa' }],
        postbackUrl: `${origin}/api/webhooks/umbrella`,
        ip,
        orderRef,
      }, credentials)
      const pixCode = extractPixCode(tx)
      if (pixCode) { await record(label, `umb_${tx.id}`, orderRef, amount, name, email, phone, String(tx.status ?? 'pending'), pixCode, feeCpfHash, cpf); return Response.json({ transactionId: `umb_${tx.id}`, orderRef, status: tx.status, amount, pixCode, expiresAt: tx.pix?.expirationDate ?? null }) }
      console.error('[umbrella] taxa transaction without pix code', tx.id, tx.status)
    }
  } catch {
    console.error('[umbrella] taxa pix failed')
  }


  return Response.json({ error: 'Não foi possível gerar o Pix agora. Tente novamente.' }, { status: 502 })
}

export const Route = createFileRoute('/api/taxa')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
