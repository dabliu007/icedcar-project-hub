import { CAR_PAGES } from './car-pages'
import { policies } from './policies'

export const SITE_URL = 'https://icedcar.com.br'

type Entry = { path: string; changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly'; priority: number }

/** Páginas públicas que devem ser indexadas; checkout, obrigado, pagar, recuperar, auth e admin ficam de fora. */
export function sitemapEntries(): Entry[] {
  return [
    { path: '/', changefreq: 'daily', priority: 1 },
    { path: '/personalizar', changefreq: 'weekly', priority: 0.9 },
    { path: '/categorias', changefreq: 'weekly', priority: 0.8 },
    ...CAR_PAGES.map((car) => ({ path: `/cooler-personalizado/${car.slug}`, changefreq: 'weekly' as const, priority: 0.8 })),
    { path: '/rastreio', changefreq: 'monthly', priority: 0.4 },
    ...policies.map((p) => ({ path: `/politicas/${p.slug}`, changefreq: 'yearly' as const, priority: 0.3 })),
  ]
}

const escapeXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function buildSitemap(lastmod = new Date().toISOString().slice(0, 10)): string {
  const urls = sitemapEntries()
    .map((e) => `  <url><loc>${escapeXml(SITE_URL + e.path)}</loc><lastmod>${lastmod}</lastmod><changefreq>${e.changefreq}</changefreq><priority>${e.priority.toFixed(1)}</priority></url>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}
