import { expect, it } from 'vitest'
import { buildUnipayBody, unipayAuthHeader, isUnipayPaid } from './unipay'
it('sends exact cents, PIX, CPF digits and a delivery address', () => {
  const b = buildUnipayBody({ customer: { name: 'A', email: 'a@a.com', phone: '(11) 9', cpf: '500.413.288-76' }, items: [{ title: 'Cooler', unitPriceCents: 24990, quantity: 1 }], postbackUrl: 'https://x/api', externalRef: 'IC1' })
  expect(b.amount).toBe(24990)
  expect(b.paymentMethod).toBe('PIX')
  expect(b.customer.document).toEqual({ number: '50041328876', type: 'CPF' })
  expect(b.shipping.address.zipCode).toBe('74980970')
})
it('authenticates with x:SECRET in Basic auth and treats PAID as paid', () => {
  expect(unipayAuthHeader('abc123')).toBe('Basic eDphYmMxMjM=')
  expect(isUnipayPaid('PAID')).toBe(true)
  expect(isUnipayPaid('REFUSED')).toBe(false)
})
