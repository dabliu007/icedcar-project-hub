import { CONSENT_REGIONS } from './tiktok-shared'

export const AD_NOTICE_VERSION = 'google-ads-v1-2026-11-08'
export const AD_NOTICE = {
  title: 'Sua privacidade',
  text: 'Usamos cookies e identificadores de anúncios do Google para medir visitas e compras confirmadas e melhorar nossos anúncios. Compartilhamos identificadores de clique, número do pedido, data, valor e moeda com o Google. Não enviamos nome, CPF, e-mail ou telefone nesta integração. Você pode aceitar, recusar ou mudar sua escolha em Configurações de cookies, sem afetar sua compra.',
  choices: ['Aceitar publicidade', 'Recusar publicidade'],
  recipient: 'Google',
  purposes: ['advertising_measurement', 'ad_optimization'],
}
export function regionNeedsAdChoice(country: string) {
  return !/^[A-Z]{2}$/.test(country) || ['XX', 'T1'].includes(country) || CONSENT_REGIONS.has(country)
}
export type AdPermission = { allowed: boolean; explicit: boolean; country: string; notice_version: string }
export function validAdPermission(value: unknown): value is AdPermission {
  if (!value || typeof value !== 'object') return false
  const p = value as Partial<AdPermission>
  return p.allowed === true && p.notice_version === AD_NOTICE_VERSION && typeof p.country === 'string' && (p.explicit === true || !regionNeedsAdChoice(p.country))
}