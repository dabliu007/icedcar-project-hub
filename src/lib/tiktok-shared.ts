import { z } from 'zod'

export const TIKTOK_PIXEL_ID = 'DB9CHDBC77UDN3PL1EFG'
export const CONSENT_REGIONS = new Set(['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'])
export const regionPermitsTikTok = (country: string) => /^[A-Z]{2}$/.test(country) && !['XX','T1'].includes(country) && !CONSENT_REGIONS.has(country)
export const tikTokEventSchema = z.object({
  event: z.enum(['PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout', 'AddPaymentInfo', 'Purchase']),
  event_id: z.string().min(1).max(100),
  url: z.string().url().max(700),
  transactionId: z.string().regex(/^[\w-]{6,90}$/).optional(),
  properties: z.object({
    currency: z.literal('BRL').optional(), value: z.number().finite().min(0).max(1000000).optional(),
    contents: z.array(z.object({content_id: z.string().max(100), content_type: z.literal('product'), price: z.number().min(0).max(100000), quantity: z.number().int().min(1).max(1000)})).max(20).optional(),
  }).default({}),
}).refine(data => data.event !== 'Purchase' || Boolean(data.transactionId), {message: 'Purchase requires a transaction'})
export const mappedTikTokEvent = (event: string) => ({PageView:'PageView',ViewContent:'ViewContent',AddToCart:'AddToCart',InitiateCheckout:'InitiateCheckout',AddPaymentInfo:'AddPaymentInfo'} as Record<string,string>)[event]
