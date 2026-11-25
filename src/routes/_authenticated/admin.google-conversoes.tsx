import { createFileRoute } from '@tanstack/react-router'
import { AdminDashboard } from '@/components/admin/admin-dashboard'
const title = 'Conversões Google | Administração IcedCar'
const description = 'Status do envio das vendas pagas ao Google Ads.'
export const Route = createFileRoute('/_authenticated/admin/google-conversoes')({ head: () => ({ meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex,nofollow' }] }), component: () => <AdminDashboard view="googleConversions" /> })
