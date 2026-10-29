import { CAR_PAGES, type CarPage } from './car-pages'

export type ProductPhoto = { path: string; alt: string; url?: string }
export type ProductContent = { slug: string; title: string; summary: string; description: string; images: ProductPhoto[]; updated_at?: string }
export const productLabel = (car: CarPage) => car.name.toLowerCase().startsWith(`${car.brand.toLowerCase()} `) ? car.name : `${car.brand} ${car.name}`
export const defaultProductTitle = (car: CarPage) => `Cooler: ${productLabel(car)}`
export function validateProductContent(input: ProductContent): ProductContent {
  if (!input || !CAR_PAGES.some(car => car.slug === input.slug)) throw new Error('Modelo inválido.')
  for (const [key, max] of [['title', 120], ['summary', 300], ['description', 10000]] as const) {
    if (typeof input[key] !== 'string' || input[key].length > max) throw new Error('Texto inválido ou muito longo.')
  }
  if (!Array.isArray(input.images) || input.images.length > 8) throw new Error('Selecione até 8 fotos.')
  const images = input.images.map(photo => {
    if (!photo || typeof photo.path !== 'string' || !new RegExp(`^${input.slug}/[a-f0-9-]+\\.webp$`).test(photo.path) || typeof photo.alt !== 'string' || photo.alt.length > 200) throw new Error('Foto inválida.')
    return { path: photo.path, alt: photo.alt.trim() }
  })
  if (new Set(images.map(photo => photo.path)).size !== images.length) throw new Error('Fotos repetidas.')
  return { slug: input.slug, title: input.title.trim(), summary: input.summary.trim(), description: input.description.trim(), images }
}