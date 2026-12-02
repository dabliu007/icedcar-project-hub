import { describe, expect, it } from 'vitest'
import { buildRecordedTimeline } from './delivery-timeline'

describe('linha do tempo do rastreio', () => {
  it('mantém a data real da compra e a última atualização registrada', () => {
    const paid = Date.parse('2026-11-10T15:00:00Z')
    const updated = Date.parse('2026-11-12T12:00:00Z')
    expect(buildRecordedTimeline(paid, 'em_transito', updated)).toEqual([
      { label: 'Em trânsito', at: updated },
      { label: 'Pagamento confirmado', at: paid },
    ])
  })
  it('não inventa datas ou etapas intermediárias para um pedido sem atualização', () => {
    expect(buildRecordedTimeline(null, 'aguardando', null)).toEqual([{ label: 'Aguardando envio', at: null }])
  })
})