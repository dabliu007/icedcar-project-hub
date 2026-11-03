import { describe, expect, it } from 'vitest'
import { normalizeTrackingName, validateTrackingForm } from './tracking-session'

describe('rastreio: nome e CPF digitados pelo cliente', () => {
  it('pede o nome completo quando falta o sobrenome', () => {
    expect(validateTrackingForm('Gabriel', '12345678900')).toBe('Informe seu nome completo')
    expect(validateTrackingForm('   ', '12345678900')).toBe('Informe seu nome completo')
  })

  it('pede um CPF válido quando o nome já está completo', () => {
    expect(validateTrackingForm('Gabriel Ferreira', '123')).toBe('Informe um CPF válido para consultar seu pedido')
    expect(validateTrackingForm('Gabriel Ferreira', '111.444.777-35')).toBeUndefined()
  })

  it('compara espaços extras no nome sem travar o envio', () => {
    expect(normalizeTrackingName('  Gabriel   Ferreira  ')).toBe('Gabriel Ferreira')
    expect(validateTrackingForm('  Gabriel   Ferreira  ', '111.444.777-35')).toBeUndefined()
  })
})
