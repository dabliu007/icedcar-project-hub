import { expect, it, vi } from 'vitest'
vi.mock('@tanstack/react-start', () => ({ createServerOnlyFn: (fn: unknown) => fn }))
const database = vi.hoisted(() => ({ row: null as { encrypted_value: string } | null }))
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: database.row, error: null }) }) }) }) } }))
import { encryptCredentials, resolveCredentials } from './gateway-settings.server'
it('keeps encrypted credentials per payment and reads original credentials after gateway rotation', async () => {
  vi.stubEnv('PIX_CREDENTIALS_ENCRYPTION_KEY', 'synthetic-test-encryption-key')
  try {
    const credentials = { publicKey: 'synthetic-public', secretKey: 'synthetic-secret' }
    database.row = { encrypted_value: await encryptCredentials(credentials, 'assetpay') }
    expect(await resolveCredentials('assetpay', 'test-transaction')).toEqual(credentials)
    database.row = null
    expect(await resolveCredentials('assetpay', 'legacy-transaction')).toBeUndefined()
  } finally { vi.unstubAllEnvs() }
})