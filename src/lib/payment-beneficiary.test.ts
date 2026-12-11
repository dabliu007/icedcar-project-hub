import { describe, expect, it } from 'vitest'
import { validatePaymentBeneficiary } from './payment-beneficiary'
import { getPolicy } from './policies'

describe('Beneficiário editável', () => {
  it('aceita trocar o nome conforme a rotação do gateway', () => {
    expect(validatePaymentBeneficiary(' MANGOFY TECNOLOGIA LTDA ')).toBe('MANGOFY TECNOLOGIA LTDA')
    expect(validatePaymentBeneficiary('GM SOLUÇÕES DIGITAIS')).toBe('GM SOLUÇÕES DIGITAIS')
  })
  it('recusa nomes vazios, inválidos ou acima do limite', () => {
    for (const value of ['', ' ', 'A', 'A'.repeat(121), 'Nome\nOutro', null]) expect(() => validatePaymentBeneficiary(value)).toThrow()
  })
  it('usa o nome escolhido na privacidade sem modificar a fonte original', () => {
    const paragraphs = getPolicy('privacidade', 'GM SOLUÇÕES DIGITAIS')?.sections.flatMap(s => s.paragraphs ?? []).join(' ')
    expect(paragraphs).toContain('processado por GM SOLUÇÕES DIGITAIS,')
    expect(getPolicy('privacidade')?.sections.flatMap(s => s.paragraphs ?? []).join(' ')).toContain('processado por PAGAR ME,')
  })
})
