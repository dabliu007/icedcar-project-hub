import { describe, expect, it } from 'vitest'
import { nextDispatchDate, trackingWhatsAppMessage } from './order-tracking'

describe('despacho no próximo dia útil em Brasília', () => {
  it('sexta-feira passa para segunda-feira', () => expect(nextDispatchDate('2026-11-13T18:00:00Z')).toBe('2026-11-16'))
  it('sábado e domingo passam para segunda-feira', () => {
    expect(nextDispatchDate('2026-11-14T18:00:00Z')).toBe('2026-11-16')
    expect(nextDispatchDate('2026-11-15T18:00:00Z')).toBe('2026-11-16')
  })
  it('segunda-feira passa para terça-feira', () => expect(nextDispatchDate('2026-11-16T18:00:00Z')).toBe('2026-11-17'))
  it('usa a data de Brasília mesmo depois da meia-noite UTC', () => expect(nextDispatchDate('2026-11-14T01:00:00Z')).toBe('2026-11-16'))
  it('não inventa data para pagamento inválido', () => expect(nextDispatchDate('invalid')).toBeNull())
})

it('mensagem usa o nome e o código do pedido sem afirmar que já foi enviado', () => {
  const message = trackingWhatsAppMessage('Maria Souza', 'BR3719314001A')
  expect(message).toContain('Maria Souza, agradecemos a sua compra.')
  expect(message).toContain('Seu código de rastreio já está disponível: BR3719314001A')
  expect(message).toContain('O envio está previsto para o próximo dia útil até o fim do dia.')
  expect(message).toContain('https://www.icecar.com.br/rastreio')
})