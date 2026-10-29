export const GATEWAYS = ['codefy', 'assetpay', 'umbrella'] as const
export type Gateway = typeof GATEWAYS[number]
export const GATEWAY_LABELS: Record<Gateway, string> = { assetpay: 'Asset Pay', codefy: 'Codefy', umbrella: 'Umbrella' }
export type GatewayCredentials = { publicKey?: string; secretKey?: string; apiKey?: string }
export function validatePriority(value: unknown): Gateway[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 3 || new Set(value).size !== value.length || value.some(g => !GATEWAYS.includes(g))) throw new Error('Selecione gateways diferentes, com pelo menos uma opção ativa.')
  return value as Gateway[]
}
export function validateCredentials(gateway: Gateway, value: GatewayCredentials) {
  const fields = gateway === 'umbrella' ? ['apiKey'] as const : ['publicKey', 'secretKey'] as const
  if (fields.some(f => typeof value?.[f] !== 'string' || !value[f]?.trim() || (value[f]?.length ?? 0) > 4096)) throw new Error('Preencha todas as chaves do gateway selecionado.')
  return Object.fromEntries(fields.map(f => [f, value[f]?.trim()])) as GatewayCredentials
}