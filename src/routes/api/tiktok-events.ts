import { createFileRoute } from '@tanstack/react-router'
import { regionPermitsTikTok, tikTokEventSchema, TIKTOK_PIXEL_ID } from '@/lib/tiktok-shared'

export const Route = createFileRoute('/api/tiktok-events')({server:{handlers:{
  GET: ({request}) => Response.json({country:request.headers.get('cf-ipcountry') ?? 'XX'}, {headers:{'Cache-Control':'no-store'}}),
  POST: async ({request}) => {
    const origin = new URL(request.url).origin
    if (request.headers.get('origin') !== origin) return Response.json({error:'Invalid origin'}, {status:403})
    if (!regionPermitsTikTok(request.headers.get('cf-ipcountry') ?? '') || /(?:^|;\s*)icedcar_tiktok_optout=1(?:;|$)/.test(request.headers.get('cookie') ?? '') || request.headers.get('sec-gpc') === '1') return Response.json({skipped:true})
    let input: unknown
    try { input = await request.json() } catch { return Response.json({error:'Invalid JSON'}, {status:400}) }
    const parsed = tikTokEventSchema.safeParse(input)
    if (!parsed.success) return Response.json({error:'Invalid event'}, {status:400})
    const data = parsed.data
    const page = new URL(data.url)
    if (page.origin !== origin) return Response.json({error:'Invalid page'}, {status:400})
    let eventTime = Math.floor(Date.now()/1000)
    if (data.event === 'Purchase' && data.transactionId) {
      const id = data.transactionId
      let paid = false
      let amount = 0
      let paidAt: string | null = null
      if (id.startsWith('mfy_')) {
        const { readMasterfyPayment } = await import('@/lib/masterfy.server')
        const tx = await readMasterfyPayment(id)
        paid = tx.paid; amount = tx.amount; paidAt = tx.paidAt
      } else if (id.startsWith('mgf_')) {
        const { getMangofyTransaction, isMangofyPaid } = await import('@/lib/mangofy')
        const tx = await getMangofyTransaction(id.slice(4))
        paid = isMangofyPaid(tx.status); amount = tx.amount / 100; paidAt = tx.paidAt
      } else if (id.startsWith('unp_')) {
        const { getUnipayTransaction, isUnipayPaid } = await import('@/lib/unipay')
        const tx = await getUnipayTransaction(id.slice(4))
        paid = isUnipayPaid(tx.status); amount = tx.amount / 100; paidAt = tx.paidAt
      } else if (id.startsWith('asp_')) {
        const { getAssetPayTransaction, isAssetPayPaid } = await import('@/lib/assetpay')
        const tx = await getAssetPayTransaction(id.slice(4))
        paid = isAssetPayPaid(tx.status); amount = tx.amount / 100
        paidAt = tx.paidAt ?? null
      } else if (id.startsWith('bkc_')) {
        const { getBlackcatTransaction, isBlackcatPaid } = await import('@/lib/blackcat')
        const tx = await getBlackcatTransaction(id.slice(4))
        paid = isBlackcatPaid(tx.status); amount = tx.amount / 100; paidAt = tx.paidAt
      } else if (id.startsWith('inv_')) {
        const { getInvictusTransaction, isInvictusPaid } = await import('@/lib/invictus')
        const tx = await getInvictusTransaction(id.slice(4))
        paid = isInvictusPaid(tx.status); amount = tx.amount / 100; paidAt = tx.paidAt
      } else if (id.startsWith('syp_')) {
        // SyncPay caps lookups per transaction; rely on the webhook-verified order instead.
        const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
        const { data } = await supabaseAdmin.from('store_orders').select('status, amount, paid_at').eq('transaction_id', id).limit(1).maybeSingle()
        paid = data?.status === 'paid'; amount = Number(data?.amount ?? 0); paidAt = data?.paid_at ?? null
      } else if (id.startsWith('bhv_')) {
        const { getBeehiveTransaction, isBeehivePaid } = await import('@/lib/beehive')
        const tx = await getBeehiveTransaction(id.slice(4))
        paid = isBeehivePaid(tx.status); amount = tx.amount / 100; paidAt = tx.paidAt
      } else if (id.startsWith('umb_')) {
        const { getTransaction, isPaidStatus } = await import('@/lib/umbrella')
        const tx = await getTransaction(id.slice(4))
        paid = isPaidStatus(tx.status); amount = tx.amount / 100; paidAt = tx.paidAt
      } else {
        const { getCodefyTransaction } = await import('@/lib/codefy')
        const tx = await getCodefyTransaction(id.replace(/^cfy_/, ''))
        paid = tx.status.toLowerCase() === 'paid'; amount = Number(tx.amount) / 100; paidAt = tx.paid_at ?? null
      }
      if (!paid) return Response.json({error:'Payment not confirmed'}, {status:409})
      // Do not invent an occurrence timestamp when the payment provider omits it.
      if (!paidAt || !Number.isFinite(Date.parse(paidAt))) return Response.json({error:'Payment timestamp unavailable'}, {status:409})
      eventTime = Math.floor(Date.parse(paidAt)/1000)
      if (eventTime > Date.now()/1000 || eventTime < Date.now()/1000 - 604800) return Response.json({error:'Payment outside reporting window'}, {status:409})
      data.properties = {currency:'BRL',value:amount}
      data.event_id = `purchase-${id}`
    }
    const token = process.env.TIKTOK_EVENTS_TOKEN
    if (!token) return Response.json({error:'Not configured'}, {status:503})
    const response = await fetch('https://business-api.tiktok.com/open_api/v1.3/event/track/', {
      method:'POST', headers:{'Content-Type':'application/json','Access-Token':token},
      body:JSON.stringify({event_source:'web',event_source_id:TIKTOK_PIXEL_ID,...(process.env.TIKTOK_TEST_EVENT_CODE ? {test_event_code:process.env.TIKTOK_TEST_EVENT_CODE} : {}),data:[{
        event:data.event,event_time:eventTime,event_id:data.event_id,
        user:{ip:request.headers.get('cf-connecting-ip') ?? undefined,user_agent:request.headers.get('user-agent') ?? ''},
        page:{url:`${page.origin}${page.pathname}`}, properties:data.properties,
      }]}),
    })
    const text = await response.text()
    if (!response.ok) { console.error(`TikTok Events API [${response.status}]: ${text}`); return Response.json({ok:false,status:response.status,error:text}, {status:502}) }
    let result: {code?:number;message?:string}
    try { result = JSON.parse(text) } catch { return Response.json({ok:false,error:'Invalid provider response'}, {status:502}) }
    if (result.code !== 0) console.error(`TikTok Events API code ${result.code}: ${result.message}`)
    return Response.json({ok:result.code === 0,code:result.code,message:result.message})
  },
}}})
