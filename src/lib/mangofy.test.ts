import { describe, expect, it } from 'vitest'
import { buildMangofyBody, isMangofyPaid, normalizeMangofy } from './mangofy'

describe('mangofy', () => {
  it('charges the exact cents of products plus shipping', () => {
    const body = buildMangofyBody({ customer: { name: 'A B', email: 'a@b.com', phone: '(11) 99999-9999', cpf: '529.982.247-25' }, items: [{ title: 'Cooler', unitPriceCents: 19700, quantity: 1 }, { title: 'Copo', unitPriceCents: 3290, quantity: 1 }], shippingCents: 1990, postbackUrl: 'https://x/api/webhooks/mangofy', externalRef: 'IC1' })
    expect(body.payment_amount).toBe(24980)
    expect(body.shipping_amount).toBe(1990)
    expect(body.customer.document).toBe('52998224725')
  })
  it('reads the pix code and only approved counts as paid', () => {
    const tx = normalizeMangofy({ payment_code: 'p1', payment_status: 'pending', payment_amount: 19700, pix: { pix_qrcode_text: '000201', pix_expires_at: '2026-06-13 14:02:01' } })
    expect(tx).toMatchObject({ id: 'p1', pixCode: '000201', expiresAt: '2026-06-13T17:02:01.000Z' })
    expect(isMangofyPaid('approved')).toBe(true)
    expect(isMangofyPaid('pending')).toBe(false)
  })
})
