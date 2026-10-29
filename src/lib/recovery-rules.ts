import { z } from 'zod'

export const RECOVERY_LIMITS = { cart: 2, pix: 3 } as const
export const recoveryCaptureSchema = z.object({
  sessionId: z.string().uuid(),
  name: z.string().trim().min(3).max(120),
  email: z.string().trim().email().max(120).transform(s => s.toLowerCase()),
  phone: z.string().min(10).max(25),
  consent: z.boolean(),
  shippingId: z.enum(['gratis', 'expresso']).optional(),
  cart: z.array(z.object({
    title: z.string().min(1).max(200), description: z.string().max(500),
    price: z.number().positive().max(10000), quantity: z.number().int().min(1).max(10),
    productId: z.string().max(60).optional(), customModel: z.boolean().optional(),
  })).min(1).max(10),
})

export function canRecover(profile: { consent: boolean; state: string; expires_at: string }, now = Date.now()) {
  return profile.consent && ['cart', 'pix'].includes(profile.state) && Date.parse(profile.expires_at) > now
}

export function recoveryEvent(state: string) {
  return state === 'paid' ? 'icedcar_paid' : state === 'pix' ? 'icedcar_pix_pending' : state === 'optout' ? 'icedcar_optout' : 'icedcar_cart_updated'
}