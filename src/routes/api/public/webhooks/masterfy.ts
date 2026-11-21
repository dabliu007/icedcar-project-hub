import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/public/webhooks/masterfy')({
  server: { handlers: { POST: async ({ request }) => {
    const { handleMasterfyWebhook } = await import('@/lib/masterfy.server')
    return handleMasterfyWebhook(request)
  } } },
})