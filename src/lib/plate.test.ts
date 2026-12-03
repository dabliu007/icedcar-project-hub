import { describe, expect, it } from 'vitest'
import { cleanPlate } from './plate'

describe('nome na placa', () => {
  it('aceita os 15 caracteres informados pelo cliente e limita nomes maiores', () => {
    expect(cleanPlate('GABRIELFERREIRA')).toBe('GABRIELFERREIRA')
    expect(cleanPlate('GABRIELFERREIRAX')).toBe('GABRIELFERREIRA')
    expect(cleanPlate('GABRIELFERREIRAXYZ')).toBe('GABRIELFERREIRA')
  })
})