import { expect, it, vi } from 'vitest'
vi.mock('@tanstack/react-start', () => ({ createServerFn: () => ({ middleware: () => ({ handler: (fn: unknown) => fn }) }) }))
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }))
import { getAdminData } from './admin.functions'
it('denies authenticated accounts without an administrator role before reading orders', async () => {
  const from = vi.fn()
  const handler = getAdminData as unknown as (args: unknown) => Promise<unknown>
  await expect(handler({ context: { userId: 'other-user', supabase: { rpc: vi.fn().mockResolvedValue({ data: false, error: null }), from } } })).rejects.toThrow('Acesso restrito')
  expect(from).not.toHaveBeenCalled()
})