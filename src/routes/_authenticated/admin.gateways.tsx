import { createFileRoute } from '@tanstack/react-router'
import { AdminDashboard } from '@/components/admin/admin-dashboard'
const title = 'Gateways Pix | Administração IcedCar'
const description = 'Configuração de prioridade e chaves dos gateways Pix da IcedCar.'
export const Route = createFileRoute('/_authenticated/admin/gateways')({ head: () => ({ meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex,nofollow' }] }), component: () => <AdminDashboard view="gateways" /> })