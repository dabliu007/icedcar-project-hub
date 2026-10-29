import { expect, it } from 'vitest'
import { CAR_PAGES } from './car-pages'
import { defaultProductTitle, validateProductContent } from './product-content'
it('uses the Cooler: brand model pattern without repeating the brand', () => {
  expect(defaultProductTitle({ slug: 'ram-1500', brand: 'RAM', name: '1500', kind: 'caminhonete', intro: '' })).toBe('Cooler: RAM 1500')
  expect(defaultProductTitle({ slug: 'bmw-x1', brand: 'BMW', name: 'BMW X1', kind: 'carro', intro: '' })).toBe('Cooler: BMW X1')
})
it('only edits catalog models and excludes payment fields from persisted content', () => {
  const data = { slug: 'f150', title: 'Cooler: Ford F150', summary: '', description: '', images: [], price: 1 }
  expect(validateProductContent(data)).toEqual({ slug: 'f150', title: 'Cooler: Ford F150', summary: '', description: '', images: [] })
  expect(CAR_PAGES.some(car => car.slug === 'f150')).toBe(true)
  expect(() => validateProductContent({ ...data, slug: 'gol' })).toThrow('Modelo inválido')
})
it('rejects photo paths belonging to a different model', () => {
  expect(() => validateProductContent({ slug: 'f150', title: '', summary: '', description: '', images: [{ path: 'hilux/abcd.webp', alt: '' }] })).toThrow('Foto inválida')
})