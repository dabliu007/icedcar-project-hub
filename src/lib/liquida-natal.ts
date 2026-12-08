/**
 * Frase que informa a restrição de pagamento da Liquida Natal.
 * Ela só pode aparecer na etapa de pagamento do checkout: as páginas da loja
 * mostram a campanha sem dizer em qual forma de pagamento o valor vale.
 */
export const LIQUIDA_PIX_ONLY_NOTICE =
  '🎄 A Liquida Natal é válida somente no Pix e se encerra em 18/12/2026. Depois, retorna ao valor padrão. Pagamentos com cartão de crédito não estão habilitados nesta oferta.'

/** Fim real da Liquida Natal (18/12/2026, 23:59 de Brasília): a contagem da loja usa esta data, nunca um prazo inventado. */
export const LIQUIDA_NATAL_ENDS_AT = Date.parse('2026-12-18T23:59:59-03:00')
