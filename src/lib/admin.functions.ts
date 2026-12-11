import { isCarrierTrackingCode } from './order-tracking'
import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'
import { isAdminIdentity, isAdminPreviewHost, isAdminLinkKey, ADMIN_KEY_HEADER } from './admin-access'
import { SHIPPING_STATUSES, RECEIPT_STATUSES, shippingStatusWithCode } from './admin-rules'
import { GATEWAYS, validatePriority, validateCredentials, type Gateway, type GatewayCredentials } from './gateway-rules'
import { validateProductContent, type ProductContent } from './product-content'
import { getCarPage } from './car-pages'
import { validatePaymentBeneficiary } from './payment-beneficiary'
import { validateStorePricing, type PricingInput } from './pricing-settings'
import { validateFlowPeriod, readVisitFlow } from './admin-visit-flow'

export const getAdminVisitFlow = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth])
  .inputValidator((input: { from: string; to: string }) => validateFlowPeriod(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context)
    const { data: counts, error } = await context.supabase.rpc('admin_visit_flow', { p_from: data.from, p_to: data.to })
    if (error) throw new Error('Não foi possível carregar o fluxo de visitas.')
    return readVisitFlow(counts)
  })

export const saveStorePricing = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: PricingInput) => validateStorePricing(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context)
    const { error } = await context.supabase.from('store_pricing_settings').upsert({ id: true, price: data.price, ...(data.googlePrice !== undefined ? { google_price: data.googlePrice } : {}), ...(data.facebookPrice !== undefined ? { facebook_price: data.facebookPrice } : {}), ...(data.tiktokPrice !== undefined ? { tiktok_price: data.tiktokPrice } : {}), updated_at: new Date().toISOString() })
    if (error) throw new Error('Não foi possível salvar os preços.')
    return { ok: true }
  })

export const savePaymentBeneficiary = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: { name: unknown }) => ({ name: validatePaymentBeneficiary(input?.name) }))
  .handler(async ({ context, data }) => {
    await assertAdmin(context)
    const { data: saved, error } = await context.supabase.from('store_pricing_settings')
      .update({ payment_beneficiary: data.name, updated_at: new Date().toISOString() }).eq('id', true)
      .select('payment_beneficiary').single()
    if (error || !saved) throw new Error('Não foi possível salvar o beneficiário. Tente novamente.')
    return { name: saved.payment_beneficiary }
  })

type Ctx = { supabase: any; userId: string }
async function assertAdmin(context: Ctx) {
  // Só no servidor: manter o import estático daqui quebraria o pacote do navegador.
  const { getRequest } = await import('@tanstack/react-start/server')
  const request = getRequest()
  const deny = async (reason: string, message: string) => { await logAdminAccess(request, 'denied', reason); throw new Error(message) }
  if (!isAdminPreviewHost(new URL(request.url).hostname) && !(await isAdminLinkKey(request.headers?.get?.(ADMIN_KEY_HEADER)))) await deny('Endereço não autorizado', 'Painel disponível somente na prévia do Lovable.')
  const { data: identity, error: identityError } = await context.supabase.auth.getUser()
  if (identityError || !identity.user || !(await isAdminIdentity(identity.user.email, identity.user.app_metadata.provider))) await deny('Conta não autorizada', 'Acesso restrito ao administrador.')
  const { data: allowed, error: roleError } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' })
  if (roleError || !allowed) await deny('Sem permissão de administrador', 'Acesso restrito ao administrador.')
  await logAdminAccess(request, 'granted', 'Acesso liberado')
}

// Records IP, browser and approximate location only — never the account e-mail or name.
async function logAdminAccess(request: Request, outcome: 'granted' | 'denied', reason: string) {
  try {
    const h = (name: string) => request.headers?.get?.(name) ?? ''
    const cf = ((request as unknown as { cf?: Record<string, unknown> }).cf ?? {})
    const ip = h('cf-connecting-ip') || h('x-real-ip') || h('x-forwarded-for').split(',')[0].trim() || 'desconhecido'
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    await supabaseAdmin.rpc('record_admin_access', { p_ip: ip, p_ua: h('user-agent'), p_outcome: outcome, p_reason: reason,
      p_city: String(cf.city ?? decodeURIComponent(h('x-vercel-ip-city')) ?? ''), p_region: String(cf.region ?? ''), p_country: String(cf.country ?? h('cf-ipcountry') ?? '') })
  } catch { /* logging never blocks the panel */ }
}

export const checkAdminAccess = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  try { await assertAdmin(context); return { ok: true } } catch { return { ok: false } }
})

export const getAdminSecurityLog = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdmin(context)
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data, error } = await supabaseAdmin.from('admin_access_log').select('id,ip,user_agent,outcome,reason,city,region,country,attempts,first_seen,last_seen').order('last_seen', { ascending: false }).limit(300)
  if (error) throw new Error('Não foi possível carregar o registro de segurança.')
  // Only counts accounts — never returns e-mail or name.
  const roles = await supabaseAdmin.from('user_roles').select('user_id').eq('role', 'admin')
  const adminIds = roles.data?.map(r => r.user_id) ?? []
  return { entries: data ?? [], adminAccounts: adminIds.length, unexpectedAdmins: Math.max(0, adminIds.length - 1) }
})

export const getGatewaySettings = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdmin(context)
  const { data, error } = await context.supabase.from('store_gateway_settings').select('priority,updated_at').eq('id', true).maybeSingle()
  if (error) throw new Error('Não foi possível carregar os gateways.')
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const saved = await supabaseAdmin.from('store_gateway_credentials').select('gateway')
  if (saved.error) throw new Error('Não foi possível carregar os gateways.')
  return { priority: data ? validatePriority(data.priority) : [...GATEWAYS], updatedAt: data?.updated_at ?? null,
    configured: { masterfy: Boolean(process.env.MASTERFY_API_KEY), mangofy: Boolean(process.env.MANGOFY_API_KEY && process.env.MANGOFY_STORE_CODE) || Boolean(saved.data?.some(g => g.gateway === 'mangofy')), unipay: Boolean(process.env.UNIPAY_SECRET_KEY) || Boolean(saved.data?.some(g => g.gateway === 'unipay')), venuspay: Boolean(process.env.VENUSPAY_SECRET_KEY) || Boolean(saved.data?.some(g => g.gateway === 'venuspay')), assetpay: Boolean(process.env.ASSETPAY_PUBLIC_KEY && process.env.ASSETPAY_SECRET_KEY) || Boolean(saved.data?.some(g => g.gateway === 'assetpay')), codefy: Boolean(process.env.CODEFY_PUBLIC_KEY && process.env.CODEFY_SECRET_KEY) || Boolean(saved.data?.some(g => g.gateway === 'codefy')), umbrella: Boolean(process.env.UMBRELLA_API_KEY) || Boolean(saved.data?.some(g => g.gateway === 'umbrella')), invictus: Boolean(process.env.INVICTUS_API_KEY) || Boolean(saved.data?.some(g => g.gateway === 'invictus')), blackcat: Boolean(process.env.BLACKCAT_API_KEY) || Boolean(saved.data?.some(g => g.gateway === 'blackcat')), beehive: Boolean(process.env.BEEHIVE_SECRET_KEY) || Boolean(saved.data?.some(g => g.gateway === 'beehive')), syncpay: Boolean(process.env.SYNCPAY_CLIENT_ID && process.env.SYNCPAY_CLIENT_SECRET) || Boolean(saved.data?.some(g => g.gateway === 'syncpay')) } }
})

export const saveProductContent = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: ProductContent) => validateProductContent(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context)
    const { error } = await context.supabase.from('store_product_content').upsert({ ...data, updated_at: new Date().toISOString() })
    if (error) throw new Error('Não foi possível salvar o produto.')
    return { ok: true }
  })

export const prepareProductUpload = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: { slug: string }) => {
    if (!input || !getCarPage(input.slug)) throw new Error('Modelo inválido.')
    return { slug: input.slug }
  }).handler(async ({ context, data }) => {
    await assertAdmin(context)
    const path = `${data.slug}/${crypto.randomUUID()}.webp`
    const { data: upload, error } = await context.supabase.storage.from('store-products').createSignedUploadUrl(path)
    if (error || !upload) throw new Error('Não foi possível preparar o envio da foto.')
    return { path, token: upload.token }
  })

export const saveGatewayPriority = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((d: { priority: unknown }) => ({ priority: validatePriority(d?.priority) }))
  .handler(async ({ context, data }) => {
    await assertAdmin(context)
    const { error } = await context.supabase.from('store_gateway_settings').upsert({ id: true, priority: data.priority, updated_at: new Date().toISOString() })
    if (error) throw new Error('Não foi possível salvar a prioridade.')
    return { ok: true }
  })

export const saveGatewayCredentials = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((d: { gateway: Gateway; credentials: GatewayCredentials }) => {
    if (!GATEWAYS.includes(d?.gateway)) throw new Error('Gateway inválido.')
    if (d.gateway === 'masterfy') throw new Error('Altere a chave da Masterfy em Configurações do projeto → Secrets.')
    return { gateway: d.gateway, credentials: validateCredentials(d.gateway, d.credentials) }
  }).handler(async ({ context, data }) => {
    await assertAdmin(context)
    const { encryptCredentials } = await import('./gateway-settings.server')
    const encrypted = await encryptCredentials(data.credentials, data.gateway)
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { error } = await supabaseAdmin.from('store_gateway_credentials').upsert({ gateway: data.gateway, encrypted_value: encrypted, updated_at: new Date().toISOString() })
    if (error) throw new Error('Não foi possível salvar as chaves.')
    return { ok: true }
  })

export const findOrdersByCpf = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth])
  .inputValidator((input: { cpf: unknown }) => {
    const digits = String(input?.cpf ?? '').replace(/\D/g, '')
    if (digits.length !== 11) throw new Error('CPF inválido.')
    return { cpf: digits }
  }).handler(async ({ context, data }) => {
    await assertAdmin(context)
    const { hashCpf } = await import('./cpf-hash.server')
    const hash = await hashCpf(data.cpf)
    const { data: rows, error } = await context.supabase.from('store_orders').select('id').eq('cpf_hash', hash).limit(100)
    if (error) throw new Error('Não foi possível buscar pelo CPF.')
    return { ids: (rows ?? []).map((r: { id: string }) => r.id) }
  })

export const getAdminData = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdmin(context)
  const [orders, sessions, receipts] = await Promise.all([
    context.supabase.from('store_orders').select('*').order('created_at', { ascending: false }).limit(1000),
    context.supabase.from('store_sessions').select('*').gte('last_seen', new Date(Date.now() - 30 * 86400000).toISOString()).order('last_seen', { ascending: false }).limit(2000),
    context.supabase.from('store_receipts').select('*').order('created_at', { ascending: false }).limit(300),
  ])
  if (orders.error || sessions.error || receipts.error) throw new Error('Não foi possível carregar os dados.')
  const list = receipts.data ?? []
  const signed = list.length ? await context.supabase.storage.from('store-receipts').createSignedUrls(list.map(r => r.file_path), 3600) : { data: [] }
  const urls = new Map<string, string>((signed.data ?? []).map((s: { path: string | null; signedUrl: string | null }) => [s.path ?? '', s.signedUrl ?? '']))
  return { orders: orders.data ?? [], sessions: sessions.data ?? [], receipts: list.map(r => ({ ...r, url: urls.get(r.file_path) ?? '' })), updatedAt: new Date().toISOString() }
})

export const syncBrevoContacts = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdmin(context)
  const { data, error } = await context.supabase.from('store_recovery_profiles').select('*').eq('consent', true).order('updated_at', { ascending: false }).limit(25)
  if (error) throw new Error('Não foi possível carregar contatos autorizados.')
  const { syncRecoveryProfile } = await import('./brevo.server')
  let synced = 0
  for (const profile of data ?? []) if ((await syncRecoveryProfile(profile)).synced) synced++
  return { eligible: data?.length ?? 0, synced }
})

export const updateShipping = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; tracking_code: string; shipping_status: string }) => {
    if (typeof d?.id !== 'string' || typeof d.tracking_code !== 'string' || d.tracking_code.length > 60) throw new Error('Dados inválidos.')
    if (!(SHIPPING_STATUSES as readonly string[]).includes(d.shipping_status)) throw new Error('Status inválido.')
    const code = d.tracking_code.trim().toUpperCase()
    if (code && !isCarrierTrackingCode(code)) throw new Error('Código de rastreio inválido.')
    return { id: d.id, tracking_code: code, shipping_status: shippingStatusWithCode(code, d.shipping_status) }
  })
  .handler(async ({ context, data }) => {
    await assertAdmin(context)
    const { data: order, error } = await context.supabase.from('store_orders').update({ tracking_code: data.tracking_code, shipping_status: data.shipping_status, shipping_updated_at: new Date().toISOString() }).eq('id', data.id).eq('status', 'paid').select('*').maybeSingle()
    if (error) throw new Error('Não foi possível salvar o rastreio.')
    if (!order) throw new Error('Pedido pago não encontrado.')
    if (data.shipping_status === 'enviado' || data.shipping_status === 'em_transito' || data.shipping_status === 'entregue') {
      const { notifyOrder } = await import('./order-email.server')
      await notifyOrder(data.shipping_status === 'entregue' ? 'order-completed' : 'order-shipped', order)
    }
    return { ok: true }
  })


export const updateReceiptStatus = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; status: string }) => {
    if (typeof d?.id !== 'string' || !(RECEIPT_STATUSES as readonly string[]).includes(d.status)) throw new Error('Dados inválidos.')
    return d
  })
  .handler(async ({ context, data }) => {
    await assertAdmin(context)
    const { error } = await context.supabase.from('store_receipts').update({ status: data.status }).eq('id', data.id)
    if (error) throw new Error('Não foi possível atualizar o comprovante.')
    return { ok: true }
  })

export const getGoogleConversions = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdmin(context)
  const since = new Date(Date.now() - 90 * 86400000).toISOString()
  const { data, error } = await context.supabase.from('store_orders').select('id,order_ref,customer_name,amount,paid_at,status,tracking,google_conversion_status,google_conversion_error,google_conversion_attempts,google_conversion_sent_at').eq('kind', 'produto').in('status', ['paid', 'cancelled']).gte('paid_at', since).order('paid_at', { ascending: false }).limit(1000)
  if (error) throw new Error('Não foi possível carregar as conversões.')
  return { rows: (data ?? []).map(r => ({ ...r, amount: Number(r.amount), tracking: r.tracking as Record<string, string> })) }
})

export const resendGoogleConversion = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => { if (!/^[0-9a-f-]{36}$/i.test(input?.id ?? '')) throw new Error('Pedido inválido'); return input })
  .handler(async ({ context, data }) => {
    await assertAdmin(context)
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    await supabaseAdmin.from('store_orders').update({ google_conversion_attempts: 0, google_conversion_next_at: null } as never).eq('id', data.id).neq('google_conversion_status', 'sent')
    const { sendGoogleConversion } = await import('./google-conversions.server')
    return { status: await sendGoogleConversion(data.id, true) }
  })
