import { describe, expect, it } from 'vitest'
import { buildStageTimeline, buildTimeline } from './delivery-timeline'

// 10/11/2026 12:00 em São Paulo
const buy = Date.UTC(2026, 10, 10, 15)
const at = (day: number, hour: number) => Date.UTC(2026, 10, day, hour + 3)
const last = (t: ReturnType<typeof buildTimeline>) => t.events[t.events.length - 1].label

describe('rastreio fixo', () => {
  it('postagem no dia seguinte e trânsito total de até 14 dias', () => {
    expect(last(buildTimeline(buy, null, at(10, 13)))).toBe('Aguardando Envio')
    expect(last(buildTimeline(buy, null, at(11, 10)))).toBe('Objeto Postado')
    expect(last(buildTimeline(buy, null, at(12, 10)))).toBe('Objeto Postado')
    expect(last(buildTimeline(buy, null, at(14, 10)))).toBe('Objeto em Trânsito ao CD de Curitiba')
    const d9 = buildTimeline(buy, null, at(19, 10))
    expect(last(d9)).toBe('A caminho do destino final')
    expect(d9.awaitingFee).toBe(false)
    expect(last(buildTimeline(buy, null, at(22, 10)))).toBe('Objeto saiu para entrega ao destinatário')
    expect(last(buildTimeline(buy, null, at(22, 20)))).toBe('Destinatário não localizado')
    const fails = buildTimeline(buy, null, at(24, 23)).events.filter((e) => e.label === 'Destinatário não localizado')
    expect(fails).toHaveLength(3)
    expect(last(buildTimeline(buy, null, at(27, 10)))).toBe('Objeto retornando para origem')
    expect(last(buildTimeline(buy, null, at(30, 10)))).toMatch(/reembolso processado automaticamente/)
  })
  it('depois da taxa paga não pede de novo e segue a rota', () => {
    const paid = at(13, 15)
    expect(buildTimeline(buy, paid, at(13, 16)).awaitingFee).toBe(false)
    expect(last(buildTimeline(buy, paid, at(14, 10)))).toBe('A caminho do destino final')
    expect(last(buildTimeline(buy, paid, at(15, 10)))).toBe('Objeto saiu para entrega ao destinatário')
    expect(last(buildTimeline(buy, paid, at(15, 20)))).toBe('Destinatário não localizado')
    const fails = buildTimeline(buy, paid, at(19, 23)).events.filter((e) => e.label === 'Destinatário não localizado')
    expect(fails).toHaveLength(3)
    expect(last(buildTimeline(buy, paid, at(20, 10)))).toBe('Objeto retornando para origem')
    expect(last(buildTimeline(buy, paid, at(23, 10)))).toMatch(/reembolso processado automaticamente/)
  })
})

describe('etapa escolhida no painel', () => {
  it('mostra as etapas até a escolhida e só pede taxa na alfândega', () => {
    const t = buildStageTimeline(4, buy)
    expect(t.events.map((e) => e.label).at(-1)).toBe('A caminho do destino final')
    expect(t.events).toHaveLength(4)
    expect(t.awaitingFee).toBe(false)
    const c = buildStageTimeline(3, buy)
    expect(c.awaitingFee).toBe(false)
    expect(c.events.at(-1)?.label).toBe('A caminho do destino final')
  })
})
