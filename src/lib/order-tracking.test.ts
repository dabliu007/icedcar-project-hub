import { describe, expect, it } from 'vitest'
import { carrierTrackingUrl, isCarrierTrackingCode, trackingWhatsAppMessage } from './order-tracking'

describe('código de rastreio real', () => {
  it('aceita código dos Correios', () => expect(isCarrierTrackingCode('AB123456789BR')).toBe(true))
  it('aceita código de outra transportadora', () => expect(isCarrierTrackingCode('JADLOG-12345678')).toBe(true))
  it('recusa a referência gerada automaticamente pela loja', () => expect(isCarrierTrackingCode('BR3719314001A')).toBe(false))
  it('recusa vazio', () => expect(isCarrierTrackingCode('')).toBe(false))
  it('Correios abre o site oficial', () => expect(carrierTrackingUrl('AB123456789BR')).toContain('rastreamento.correios.com.br'))
  it('outra transportadora não ganha link inventado', () => expect(carrierTrackingUrl('JADLOG-12345678')).toBeNull())
})

describe('mensagem de envio', () => {
  it('leva o código e o link dos Correios', () => {
    const message = trackingWhatsAppMessage('Maria Souza', 'AB123456789BR')
    expect(message).toContain('Maria Souza')
    expect(message).toContain('AB123456789BR')
    expect(message).toContain('rastreamento.correios.com.br')
  })
})
