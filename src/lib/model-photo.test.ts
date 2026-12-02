import { describe, expect, it } from 'vitest'
import { FALLBACK_PHOTO, findCarPage, modelPhoto } from './model-photo'

describe('foto do modelo escolhido', () => {
  it('liga nomes do personalizador às páginas do catálogo', () => {
    expect(findCarPage('Toyota', 'Hilux')?.slug).toBe('hilux')
    expect(findCarPage('Toyota', 'Hilux SW4')?.slug).toBe('hilux-sw4')
    expect(findCarPage('Ram', '1500')?.slug).toBe('ram-1500')
    expect(findCarPage('Ford', 'F-250')?.slug).toBe('f250')
    expect(findCarPage('Honda', 'Civic')?.slug).toBe('civic-g10')
    expect(findCarPage('Fiat', 'Strada')).toBeUndefined()
  })
  const content = [{ slug: 'hilux', title: '', summary: '', description: '', images: [
    { path: 'hilux/a.webp', alt: 'Cooler Hilux frente', url: 'https://x/a' },
    { path: 'hilux/b.webp', alt: 'Cooler Hilux traseira', url: 'https://x/b' },
  ] }]
  it('prefere a foto do lado escolhido', () => {
    expect(modelPhoto(content, 'Toyota', 'Hilux', 'Traseira').src).toBe('https://x/b')
    expect(modelPhoto(content, 'Toyota', 'Hilux', 'Frontal').src).toBe('https://x/a')
    expect(modelPhoto(content, 'Toyota', 'Hilux', '').src).toBe('https://x/a')
  })
  it('sem foto do modelo usa a imagem ilustrativa', () => {
    const photo = modelPhoto(content, 'Fiat', 'Strada', 'Traseira')
    expect(photo).toEqual({ src: FALLBACK_PHOTO, alt: 'Exemplo de cooler IcedCar', exact: false })
  })
})
