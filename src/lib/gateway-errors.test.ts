import { describe, expect, it } from 'vitest'
import { AssetPayError } from './assetpay'
import { CodefyError } from './codefy'
import { UmbrellaError } from './umbrella'
import { isTransactionNotFound, TransactionNotFoundError } from './gateway-errors'

describe('isTransactionNotFound', () => {
  it('trata o erro próprio de transação inexistente como não encontrada', () => {
    expect(isTransactionNotFound(new TransactionNotFoundError())).toBe(true)
  })

  it('trata a resposta 404 de cada gateway como não encontrada', () => {
    expect(isTransactionNotFound(new AssetPayError('Falha ao comunicar com a Asset Pay', 404))).toBe(true)
    expect(isTransactionNotFound(new CodefyError('Falha ao comunicar com a Codefy', 404))).toBe(true)
    expect(isTransactionNotFound(new UmbrellaError('Falha ao comunicar com o gateway', 404))).toBe(true)
  })

  it('não confunde indisponibilidade do gateway com transação inexistente', () => {
    expect(isTransactionNotFound(new AssetPayError('Falha ao comunicar com a Asset Pay', 500))).toBe(false)
    expect(isTransactionNotFound(new CodefyError('Falha ao comunicar com a Codefy', 422))).toBe(false)
    expect(isTransactionNotFound(new Error('Falha ao comunicar com a Blackcat'))).toBe(false)
    expect(isTransactionNotFound(undefined)).toBe(false)
  })
})
