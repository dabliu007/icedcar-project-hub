import { createFileRoute } from '@tanstack/react-router'
import { AdminDashboard } from '@/components/admin/admin-dashboard'
const title = 'Produtos | Administração IcedCar'
const description = 'Gerencie fotos e descrições dos produtos da loja IcedCar.'
export const Route = createFileRoute('/_authenticated/admin/produtos')({ head: () => ({ meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex,nofollow' }] }), component: () => <AdminDashboard view="products" /> })