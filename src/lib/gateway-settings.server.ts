import { createServerOnlyFn } from '@tanstack/react-start'
import { GATEWAYS, validatePriority, type Gateway, type GatewayCredentials } from './gateway-rules'

const encryptionKey = createServerOnlyFn(async () => {
  const secret = process.env.PIX_CREDENTIALS_ENCRYPTION_KEY
  if (!secret) throw new Error('Proteção das chaves indisponível.')
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret))
  return crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt'])
})
export async function encryptCredentials(value: GatewayCredentials, gateway: Gateway) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(gateway) }, await encryptionKey(), new TextEncoder().encode(JSON.stringify(value)))
  return `${btoa(String.fromCharCode(...iv))}.${btoa(String.fromCharCode(...new Uint8Array(encrypted)))}`
}
async function decryptCredentials(value: string, gateway: Gateway): Promise<GatewayCredentials> {
  const [iv, ciphertext] = value.split('.')
  if (!iv || !ciphertext) throw new Error('Chaves indisponíveis.')
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Uint8Array.from(atob(iv), c => c.charCodeAt(0)), additionalData: new TextEncoder().encode(gateway) }, await encryptionKey(), Uint8Array.from(atob(ciphertext), c => c.charCodeAt(0)))
  return JSON.parse(new TextDecoder().decode(plain))
}
export async function getGatewayPriority() {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data, error } = await supabaseAdmin.from('store_gateway_settings').select('priority').eq('id', true).maybeSingle()
  if (error) throw new Error('Configuração de pagamento indisponível.')
  return data ? validatePriority(data.priority) : [...GATEWAYS]
}
export async function resolveCredentials(gateway: Gateway, transactionId?: string) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  if (transactionId) {
    const prefix = { assetpay: 'asp_', codefy: 'cfy_', umbrella: 'umb_' }[gateway]
    const { data, error } = await supabaseAdmin.from('store_payment_credentials').select('encrypted_value').eq('transaction_id', prefix + transactionId).maybeSingle()
    if (error) throw new Error('Chaves do pagamento indisponíveis.')
    if (data) return decryptCredentials(data.encrypted_value, gateway)
    // Transactions created before snapshots used the original project credentials.
    return undefined
  }
  const { data, error } = await supabaseAdmin.from('store_gateway_credentials').select('encrypted_value').eq('gateway', gateway).maybeSingle()
  if (error) throw new Error('Chaves do gateway indisponíveis.')
  return data ? decryptCredentials(data.encrypted_value, gateway) : undefined
}
export async function rememberCredentials(gateway: Gateway, id: string, credentials: GatewayCredentials) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const prefix = { assetpay: 'asp_', codefy: 'cfy_', umbrella: 'umb_' }[gateway]
  const { error } = await supabaseAdmin.from('store_payment_credentials').upsert({ transaction_id: prefix + id, gateway, encrypted_value: await encryptCredentials(credentials, gateway) })
  if (error) throw new Error('Não foi possível proteger as chaves do pagamento.')
}