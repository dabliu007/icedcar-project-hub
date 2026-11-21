export const GATEWAYS = ['blackcat', 'assetpay', 'codefy', 'umbrella', 'invictus', 'venuspay', 'unipay', 'mangofy', 'beehive', 'syncpay', 'masterfy'] as const
export type Gateway = typeof GATEWAYS[number]
export const GATEWAY_LABELS: Record<Gateway, string> = { assetpay: 'Asset Pay', codefy: 'Codefy', umbrella: 'Umbrella', invictus: 'Invictus Pay', blackcat: 'Blackcat', venuspay: 'VenusPay', unipay: 'UniPay', mangofy: 'Mangofy', beehive: 'Beehive', syncpay: 'Sync Pay', masterfy: 'Masterfy' }
export const GATEWAY_PREFIX: Record<Gateway, string> = { assetpay: 'asp_', codefy: 'cfy_', umbrella: 'umb_', invictus: 'inv_', blackcat: 'bkc_', venuspay: 'vnp_', unipay: 'unp_', mangofy: 'mgf_', beehive: 'bhv_', syncpay: 'syp_', masterfy: 'mfy_' }
export const usesSingleKey = (gateway: Gateway) => gateway === 'umbrella' || gateway === 'invictus' || gateway === 'blackcat' || gateway === 'venuspay' || gateway === 'unipay' || gateway === 'beehive' || gateway === 'masterfy'
export type GatewayCredentials = { publicKey?: string; secretKey?: string; apiKey?: string }
export function validatePriority(value: unknown): Gateway[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > GATEWAYS.length || new Set(value).size !== value.length || value.some(g => !GATEWAYS.includes(g))) throw new Error('Selecione gateways diferentes, com pelo menos uma opção ativa.')
  return value as Gateway[]
}
export function validateCredentials(gateway: Gateway, value: GatewayCredentials) {
  const fields = usesSingleKey(gateway) ? ['apiKey'] as const : ['publicKey', 'secretKey'] as const
  if (fields.some(f => typeof value?.[f] !== 'string' || !value[f]?.trim() || (value[f]?.length ?? 0) > 4096)) throw new Error('Preencha todas as chaves do gateway selecionado.')
  return Object.fromEntries(fields.map(f => [f, value[f]?.trim()])) as GatewayCredentials
}
