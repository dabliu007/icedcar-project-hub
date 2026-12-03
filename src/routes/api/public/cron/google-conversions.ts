import { createFileRoute } from '@tanstack/react-router'
import { authenticateCronRequest } from '@/integrations/supabase/cron-auth'

export const Route = createFileRoute('/api/public/cron/google-conversions')({ server: { handlers: { POST: async ({ request }) => {
  const denied = await authenticateCronRequest(request)
  if (denied) return denied
  const { processGoogleConversions } = await import('@/lib/google-conversions.server')
  const google = await processGoogleConversions()
  const { processMetaPurchases } = await import('@/lib/meta-events.server')
  const meta = await processMetaPurchases()
  return Response.json({ ...google, meta })
} } } })
