import { expect, it, vi } from 'vitest'
vi.mock('@tanstack/react-start', () => ({ createServerFn: () => { const chain = { middleware: () => chain, inputValidator: () => chain, handler: (fn: unknown) => fn }; return chain } }))
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }))
vi.mock('@tanstack/react-start/server', () => ({ getRequest: () => ({ url: 'http://localhost:8080' }) }))
import { getAdminData } from './admin.functions'
it('denies authenticated accounts without an administrator role before reading orders', async () => {
  const from = vi.fn()
  const handler = getAdminData as unknown as (args: unknown) => Promise<unknown>
  await expect(handler({ context: { userId: 'other-user', supabase: { auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { email: 'magokplays@gmail.com', app_metadata: { provider: 'custom:lovable' } } }, error: null }) }, rpc: vi.fn().mockResolvedValue({ data: false, error: null }), from } } })).rejects.toThrow('Acesso restrito')
  expect(from).not.toHaveBeenCalled()
})