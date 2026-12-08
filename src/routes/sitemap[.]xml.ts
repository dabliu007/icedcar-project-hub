import { createFileRoute } from '@tanstack/react-router'
import { buildSitemap } from '@/lib/sitemap'

/** Sitemap gerado a partir do catálogo: modelos novos entram sozinhos e nenhum link quebrado é enviado ao Google. */
export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () =>
        new Response(buildSitemap(), {
          headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' },
        }),
    },
  },
})
