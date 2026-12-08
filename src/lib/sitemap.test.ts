import { describe, expect, it } from 'vitest'
import { buildSitemap, sitemapEntries } from './sitemap'
import { CAR_PAGES, getCarPage } from './car-pages'

describe('sitemap', () => {
  it('lista todas as páginas de modelo e nenhuma inexistente', () => {
    const models = sitemapEntries().filter((e) => e.path.startsWith('/cooler-personalizado/'))
    expect(models).toHaveLength(CAR_PAGES.length)
    for (const e of models) expect(getCarPage(e.path.split('/').pop()!)).toBeDefined()
  })
  it('não expõe páginas privadas', () => {
    const xml = buildSitemap('2026-12-08')
    for (const path of ['/checkout', '/obrigado', '/pagar', '/recuperar', '/auth', '/admin', '/api/']) expect(xml).not.toContain(`icedcar.com.br${path}`)
    expect(xml).toContain('<loc>https://icedcar.com.br/</loc>')
  })
})
