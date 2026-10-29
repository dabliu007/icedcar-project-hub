import { expect, it } from 'vitest'
import { canRecover, RECOVERY_LIMITS, recoveryCaptureSchema, recoveryEvent } from './recovery-rules'

it('limits recovery to two cart emails', () => expect(RECOVERY_LIMITS.cart).toBe(2))
it('limits recovery to three pending Pix emails', () => expect(RECOVERY_LIMITS.pix).toBe(3))
it('stops recovery when the payment is confirmed', () => {
  expect(canRecover({ consent: true, state: 'paid', expires_at: '2099-01-01' })).toBe(false)
  expect(recoveryEvent('paid')).toBe('icedcar_paid')
})
it('does not recover contacts without consent', () => expect(canRecover({ consent: false, state: 'cart', expires_at: '2099-01-01' })).toBe(false))
it('does not recover expired Pix', () => expect(canRecover({ consent: true, state: 'pix', expires_at: '2020-01-01' })).toBe(false))
it('requires name, phone, email and a nonempty cart', () => {
  expect(recoveryCaptureSchema.safeParse({ sessionId: crypto.randomUUID(), name: '', email: 'bad', phone: '', consent: true, cart: [] }).success).toBe(false)
})