import { describe, expect, it } from 'vitest'
import { CAR_PAGES } from './car-pages'
import { buildMerchantFeed, merchantImagePath } from './merchant-feed'
import { defaultProductTitle } from './product-content'

const contents = CAR_PAGES.map(car => ({ slug: car.slug, title: defaultProductTitle(car), summary: '', description: '', images: [{ path: `${car.slug}/1234-abcd.webp`, alt: 'Traseira' }] }))

describe('Merchant product data', () => {
  it('applies the administrator price to all 24 models', () => {
    expect(buildMerchantFeed(contents, 99.9).match(/<g:price>99.90 BRL<\/g:price>/g)).toHaveLength(24)
  })
  it('includes all 24 existing models exactly once with the current R$ 249,90 price', () => {
    const feed = buildMerchantFeed(contents)
    expect(feed.match(/<item>/g)).toHaveLength(24)
    expect(feed.match(/<g:price>249.90 BRL<\/g:price>/g)).toHaveLength(24)
    for (const car of CAR_PAGES) expect(feed.split(`<g:id>icedcar-${car.slug}</g:id>`)).toHaveLength(2)
  })
  it('uses the store domain and stable token-free photo links', () => {
    const feed = buildMerchantFeed(contents)
    expect(feed).toContain('https://www.icecar.com.br/api/public/product-image/hilux/1234-abcd.webp')
    expect(feed).not.toContain('token=')
    expect(feed).not.toContain('supabase')
  })
  it('preserves overrides, escapes XML and does not invent GTINs', () => {
    const feed = buildMerchantFeed(contents.map(row => ({ ...row, title: 'Cooler & carro <personalizado>', description: 'Minha descrição & detalhes' })))
    expect(feed).toContain('Cooler &amp; carro &lt;personalizado&gt;')
    expect(feed).toContain('Minha descrição &amp; detalhes')
    expect(feed).not.toContain('<g:gtin>')
    expect(feed).toContain('<g:brand>IcedCar</g:brand>')
  })
  it('rejects missing photos instead of submitting unrelated images', () => {
    expect(() => buildMerchantFeed([])).toThrow('Produto sem fotos: hilux')
  })
  it('rejects paths outside the selected model', () => {
    expect(() => merchantImagePath('hilux', 'ram-3500/1234-abcd.webp')).toThrow()
    expect(() => merchantImagePath('hilux', 'hilux/../../secret.webp')).toThrow()
  })
})