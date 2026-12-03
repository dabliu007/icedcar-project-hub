import { CONSENT_REGIONS } from './tiktok-shared'

export const AD_NOTICE_VERSION = 'advertising-v2-2026-12-03'
export const AD_NOTICE = {
  title: 'Sua privacidade',
  text: 'Usamos cookies e identificadores de anúncios do Google e da Meta (Facebook/Instagram) para medir visitas e compras confirmadas e melhorar nossos anúncios. Compartilhamos identificadores de clique e cookies, número do pedido, data, valor e moeda; a Meta também recebe IP e navegador. Não enviamos nome, CPF, e-mail ou telefone nessas integrações. Você pode aceitar, recusar ou mudar sua escolha em Configurações de cookies, sem afetar sua compra.',
  choices: ['Aceitar publicidade', 'Recusar publicidade'],
  recipient: 'Google e Meta Platforms',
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