import { describe, expect, it } from 'vitest'
import { ICEDCAR_META_PIXEL_ID, confirmedMetaPurchase, metaParams } from './meta-events'

const now = Date.parse('2026-12-03T18:00:00Z')
const order = { order_ref: 'ICTEST123', status: 'paid', kind: 'produto', paid_at: '2026-12-03T17:00:00Z', amount: 399.99 }

describe('novo Facebook Pixel', () => {
  it('usa o pixel informado pelo dono', () => expect(ICEDCAR_META_PIXEL_ID).toBe('1716654070024141'))
  it('não conta Pix gerado ou parcialmente pago como Compra', () => {
    expect(confirmedMetaPurchase({ ...order, status: 'pending' }, now)).toBeNull()
    expect(confirmedMetaPurchase({ ...order, status: 'partially_paid' }, now)).toBeNull()
  })
  it('compartilha um ID estável e o valor exato após a confirmação do pagamento', () => {
    const event = confirmedMetaPurchase(order, now)
    expect(event).toEqual({ event_name: 'Purchase', event_id: 'purchase-ICTEST123', event_time: 1796317200, custom_data: { value: 399.99, currency: 'BRL', order_id: 'ICTEST123' } })
    expect(confirmedMetaPurchase(order, now + 60000)).toEqual(event)
  })
  it('não inventa horário nem envia taxas legadas', () => {
    expect(confirmedMetaPurchase({ ...order, paid_at: null }, now)).toBeNull()
    expect(confirmedMetaPurchase({ ...order, kind: 'taxa' }, now)).toBeNull()
  })
  it('não compartilha nomes da personalização ou dados do comprador', () => {
    expect(metaParams({ value: 197, currency: 'BRL', content_name: 'Placa GABRIEL', cpf: '123', email: 'teste@example.com', contents: [{ title: 'Gabriel' }] })).toEqual({ value: 197, currency: 'BRL' })
  })
})