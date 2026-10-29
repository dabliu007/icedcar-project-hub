import { CAR_PAGES, type CarPage } from '@/lib/car-pages'

export type CatalogCategory = 'todos' | CarPage['kind']
export const STORE_BRANDS = [...new Set(CAR_PAGES.map((car) => car.brand))]

export function filterStoreCatalog(query: string, category: CatalogCategory, brand = '') {
  const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
  const words = normalize(query).split(/\s+/).filter(Boolean)
  return CAR_PAGES.filter((car) => {
    const text = normalize(`${car.brand} ${car.name} ${car.kind === 'caminhonete' ? 'caminhonete' : 'carro'}`)
    return (!brand || car.brand === brand) && (category === 'todos' || category === car.kind) && words.every((word) => text.includes(word))
  })
}