import { expect, it, vi } from 'vitest'
vi.mock('@tanstack/react-start', () => ({ createServerFn: () => { const chain = { middleware: () => chain, inputValidator: () => chain, handler: (fn: unknown) => fn }; return chain } }))
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }))
vi.mock('@tanstack/react-start/server', () => ({ getRequest: () => ({ url: 'http://localhost:8080' }) }))
import { getAdminData, getAdminVisitFlow, saveGatewayPriority, saveGatewayCredentials, getGatewaySettings, syncBrevoContacts, saveProductContent, prepareProductUpload, findOrdersByCpf } from './admin.functions'
it('denies authenticated accounts without an administrator role before reading orders', async () => {
  const from = vi.fn()
  const handler = getAdminData as unknown as (args: unknown) => Promise<unknown>
  await expect(handler({ context: { userId: 'other-user', supabase: { auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { email: 'owner@example.com', app_metadata: { provider: 'custom:lovable' } } }, error: null }) }, rpc: vi.fn().mockResolvedValue({ data: false, error: null }), from } } })).rejects.toThrow('Acesso restrito')
  expect(from).not.toHaveBeenCalled()
})
it('denies CPF order lookup before hashing or querying for unauthorized accounts', async () => {
  const from = vi.fn()
  const handler = findOrdersByCpf as unknown as (args: unknown) => Promise<unknown>
  await expect(handler({ context: { userId: 'other-user', supabase: { auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { email: 'owner@example.com', app_metadata: { provider: 'custom:lovable' } } }, error: null }) }, rpc: vi.fn().mockResolvedValue({ data: false, error: null }), from } }, data: { cpf: '12345678901' } })).rejects.toThrow('Acesso restrito')
  expect(from).not.toHaveBeenCalled()
})
it('denies visit flow aggregates for unauthorized accounts', async () => {
  const rpc = vi.fn()
  const handler = getAdminVisitFlow as unknown as (args: unknown) => Promise<unknown>
  await expect(handler({ context: { userId: 'other', supabase: { auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { email: 'owner@example.com', app_metadata: { provider: 'custom:lovable' } } } }) }, rpc } }, data: { from: '2026-12-11', to: '2026-12-12' } })).rejects.toThrow('Acesso restrito')
  expect(rpc).not.toHaveBeenCalled()
})
it('denies gateway reads and changes before accessing settings or credentials for unauthorized accounts', async () => {
  const from = vi.fn()
  const context = { userId: 'other', supabase: { auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { email: 'owner@example.com', app_metadata: { provider: 'custom:lovable' } } } }) }, rpc: vi.fn().mockResolvedValue({ data: false }), from } }
  for (const fn of [saveGatewayPriority, saveGatewayCredentials, getGatewaySettings, syncBrevoContacts, saveProductContent, prepareProductUpload]) {
    await expect((fn as unknown as (input: unknown) => Promise<unknown>)({ context, data: {} })).rejects.toThrow('Acesso restrito')
  }
  expect(from).not.toHaveBeenCalled()
})