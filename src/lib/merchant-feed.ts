import { CAR_PAGES } from './car-pages'
import { PRICE } from './pricing'
import { defaultProductTitle, type ProductContent } from './product-content'

export const MERCHANT_SITE = 'https://www.icecar.com.br'

export function merchantImagePath(slug: string, path: string) {
  if (!CAR_PAGES.some(car => car.slug === slug) || !new RegExp(`^${slug}/[a-f0-9-]+\\.webp$`).test(path)) throw new Error('Foto inválida.')
  return `/api/public/product-image/${slug}/${path.split('/')[1]}`
}

const xml = (value: string) => value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[<>&"']/g, char => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char] ?? char)
const tag = (name: string, value: string) => `<g:${name}>${xml(value)}</g:${name}>`

export function buildMerchantFeed(contents: ProductContent[], price = PRICE) {
  const items = CAR_PAGES.map(car => {
    const content = contents.find(row => row.slug === car.slug)
    // Never submit a generic/placeholder photograph in place of the actual model.
    if (!content?.images.length) throw new Error(`Produto sem fotos: ${car.slug}`)
    const images = content.images.map(photo => `${MERCHANT_SITE}${merchantImagePath(car.slug, photo.path)}`)
    const description = content.description || `${car.intro} Com 45 litros, espaço para até 60 latas e conservação térmica por até 12 horas, seu IcedCar é feito para acompanhar os encontros, viagens e churrascos.`
    return `<item>${[
      tag('id', `icedcar-${car.slug}`),
      tag('title', content.title || defaultProductTitle(car)),
      tag('description', description),
      tag('link', `${MERCHANT_SITE}/cooler-personalizado/${car.slug}`),
      tag('image_link', images[0] ?? ''),
      ...images.slice(1).map(image => tag('additional_image_link', image)),
      tag('availability', 'in_stock'), tag('condition', 'new'),
      tag('price', `${price.toFixed(2)} BRL`), tag('brand', 'IcedCar'),
      // Personalized products have no assigned GTIN/MPN; never invent identifiers.
      tag('identifier_exists', 'no'),
    ].join('')}</item>`
  }).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>IcedCar — Coolers personalizados</title><link>${MERCHANT_SITE}</link><description>Catálogo de coolers personalizados IcedCar</description>\n${items}\n</channel></rss>`
}