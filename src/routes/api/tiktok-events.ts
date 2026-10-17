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
    if (data.event === 'Purchase' && data.transactionId) {
      const status = await fetch(new URL(`/api/pix/${encodeURIComponent(data.transactionId)}`, origin), {headers:{cookie:request.headers.get('cookie') ?? ''}})
      if (!status.ok || !(await status.json() as {paid?:boolean}).paid) return Response.json({error:'Payment not confirmed'}, {status:409})
      data.event_id = `purchase-${data.transactionId}`
    }
    const token = process.env.TIKTOK_EVENTS_TOKEN
    if (!token) return Response.json({error:'Not configured'}, {status:503})
    const response = await fetch('https://business-api.tiktok.com/open_api/v1.3/event/track/', {
      method:'POST', headers:{'Content-Type':'application/json','Access-Token':token},
      body:JSON.stringify({event_source:'web',event_source_id:TIKTOK_PIXEL_ID,data:[{
        event:data.event,event_time:Math.floor(Date.now()/1000),event_id:data.event_id,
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
