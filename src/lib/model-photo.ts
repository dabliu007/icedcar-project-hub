import { CAR_PAGES, type CarPage } from './car-pages'
import type { ProductContent } from './product-content'

export const FALLBACK_PHOTO = '/media/icedcar-main.webp'

const key = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')

/** Finds the catalog page for a brand/model picked in the customizer (e.g. Ram + "1500" → ram-1500, Ford + "F-250" → f250). */
export function findCarPage(brand: string, model: string): CarPage | undefined {
  const b = key(brand)
  const m = key(model)
  if (!b || !m) return undefined
  const sameBrand = CAR_PAGES.filter((c) => key(c.brand) === b)
  const names = (c: CarPage) => [key(c.name), key(c.name).replace(b, '')]
  return sameBrand.find((c) => names(c).includes(m)) ?? sameBrand.find((c) => names(c).some((n) => n.startsWith(m) && n.length - m.length <= 3))
}

/** Picks the photo of the chosen side (front/rear) by its description; falls back to the first photo. */
export function pickSidePhoto<T extends { alt: string }>(images: T[], view: string): { photo: T; sideMatch: boolean } | null {
  if (!images.length) return null
  const side = view === 'Frontal' ? /fronta|frente|dianteir/i : view === 'Traseira' ? /trasei|traz|tras\b/i : null
  const match = side ? images.find((i) => side.test(i.alt)) : undefined
  return { photo: match ?? images[0]!, sideMatch: !!match }
}

export type ModelPhoto = { src: string; alt: string; exact: boolean }

/** Photo of the picked model, preferring the chosen side (front/rear) when the photo description says so. */
export function modelPhoto(content: ProductContent[] | undefined, brand: string, model: string, view: string): ModelPhoto {
  const page = findCarPage(brand, model)
  const images = (page && content?.find((c) => c.slug === page.slug)?.images.filter((i) => i.url)) || []
  const picked = pickSidePhoto(images, view)
  if (!page || !picked) return { src: FALLBACK_PHOTO, alt: 'Exemplo de cooler IcedCar', exact: false }
  return { src: picked.photo.url!, alt: picked.photo.alt || `Cooler ${page.brand} ${page.name}`, exact: true }
}
