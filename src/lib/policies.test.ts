import { describe, expect, it } from 'vitest'

import { STORE_ADDRESS_LINE, STORE_INFO } from './policies'

// Dados cadastrais informados pelo dono em 01/12/2026: devem aparecer no rodapé
// e na política de privacidade sem divergir entre as páginas.
describe('identificação fiscal da loja', () => {
  it('mantém o CNPJ e a inscrição estadual confirmados', () => {
    expect(STORE_INFO.cnpj).toBe('58.286.883/0001-28')
    expect(STORE_INFO.cnpjDigits).toBe('58286883000128')
    expect(STORE_INFO.stateRegistration).toBe('151.761.570.112')
    expect(STORE_INFO.stateRegistrationUf).toBe('SP')
  })

  it('mantém razão social, nome fantasia e demais dados cadastrais', () => {
    expect(STORE_INFO.legalName).toBe(
      'Ice Car Manutencao e Instalacao de Ar Condicionado e Direcao Hidraulica LTDA',
    )
    expect(STORE_INFO.tradeName).toBe('Ice Car')
    expect(STORE_INFO.openedAt).toBe('29/11/2024')
    expect(STORE_INFO.size).toBe('Empresa de Pequeno Porte')
    expect(STORE_INFO.legalNature).toBe('Sociedade Empresária Limitada')
    expect(STORE_INFO.capital).toBe('R$ 60.000,00')
    expect(STORE_INFO.entityType).toBe('Matriz')
    expect(STORE_INFO.status).toBe('Ativa')
    expect(STORE_INFO.statusSince).toBe('29/11/2024')
  })

  it('não expõe mais o CNPJ antigo em nenhuma política', () => {
    const text = JSON.stringify(STORE_INFO)
    expect(text).not.toContain('41.720.239/0001-13')
    expect(text).not.toContain('MARTINS & RODRIGUES')
  })

  it('usa a mesma identificação fiscal na política de privacidade', () => {
    expect(STORE_ADDRESS_LINE).toContain('São Paulo')
    expect(STORE_ADDRESS_LINE).toContain('Santo Amaro')
    expect(STORE_ADDRESS_LINE).toContain('04745-000')
    expect(STORE_ADDRESS_LINE).not.toContain('Londrina')
    expect(STORE_INFO.cnpj).toBe('58.286.883/0001-28')
  })
})
