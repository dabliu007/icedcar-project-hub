import { describe, expect, it } from 'vitest'
import { previewPrompt } from './cooler-preview-prompt'
import { pickSidePhoto } from './model-photo'

describe('prévia com IA', () => {
  it('com a foto do próprio modelo, só troca a cor e a placa', () => {
    const p = previewPrompt({ car: 'Toyota Hilux', color: 'Preto', view: 'rear', plate: 'JOAO', reference: 'model-same-side' })
    expect(p).toContain('Edit this product photo')
    expect(p).toContain('Toyota Hilux')
    expect(p).toContain('preto')
    expect(p).toContain('"JOAO"')
    expect(p).not.toContain('RAM')
  })
  it('com a foto do outro lado, pede o lado escolhido', () => {
    const p = previewPrompt({ car: 'Honda Civic', color: 'Branco', view: 'front', plate: '', reference: 'model-other-side' })
    expect(p).toContain('sculpted as the rear of a Honda Civic')
    expect(p).toContain('front (grille')
    expect(p).toContain('Keep the Brazilian Mercosul license plate as it is')
  })
  it('sem foto do modelo, usa a referência genérica sem copiar a RAM', () => {
    const p = previewPrompt({ car: 'Fiat Strada', color: 'verde musgo', view: 'rear', plate: 'ANA', reference: 'generic' })
    expect(p).toContain('Do not copy the RAM')
    expect(p).toContain('Fiat Strada')
    expect(p).toContain('verde musgo')
  })
  it('escolhe a foto do lado pedido pela descrição', () => {
    const images = [{ alt: 'Cooler Hilux frente' }, { alt: 'Cooler Hilux traseira' }]
    expect(pickSidePhoto(images, 'Traseira')).toEqual({ photo: images[1], sideMatch: true })
    expect(pickSidePhoto([images[0]!], 'Traseira')).toEqual({ photo: images[0], sideMatch: false })
    expect(pickSidePhoto([], 'Traseira')).toBeNull()
  })
})

describe('cor da prévia', () => {
  it('cores claras usam a prévia branca e as demais a preta', async () => {
    const { previewBaseColor, isBaseColor } = await import('./cooler-preview-prompt')
    expect(previewBaseColor('Branco')).toBe('Branco')
    expect(previewBaseColor('Prata')).toBe('Branco')
    expect(previewBaseColor('Preto')).toBe('Preto')
    expect(previewBaseColor('Vermelho')).toBe('Preto')
    expect(previewBaseColor('verde musgo')).toBe('Preto')
    expect(isBaseColor('Preto')).toBe(true)
    expect(isBaseColor('Prata')).toBe(false)
  })
})
