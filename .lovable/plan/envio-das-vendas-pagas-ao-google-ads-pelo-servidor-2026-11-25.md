# Envio das vendas pagas ao Google Ads pelo servidor

## O que já existe (Passo 0)
- A loja já captura gclid, gbraid, wbraid, UTMs, fbclid e ttclid a cada troca de página e guarda até o checkout.
- Os pedidos já salvam esses dados (campo de rastreio) e a permissão de anúncios do cliente no momento do pagamento.
- Já existe um arquivo CSV protegido por senha que o Google Ads pode importar automaticamente.
- O navegador ainda dispara a Compra nas três contas (AW-18514126903, AW-18476760520, AW-18511825514), o que falha quando o cliente paga no app do banco e não volta.
- Vou auditar onde os click IDs se perdem (links, botões "Personalizar", ida ao checkout, cookies de 90 dias) e corrigir.

## O que vou construir
1. **Captura reforçada**: cookie próprio + armazenamento local por 90 dias, página de entrada, referrer e horário do clique; novo click ID substitui o antigo, vazio nunca apaga.
2. **Pedido**: colunas próprias de rastreio e de status do envio (pendente, enviado, falhou, sem click ID, estornado), tentativas e erro; acesso só pelo servidor.
3. **Envio automático**: quando o pedido vira pago (qualquer gateway, Pix dividido conta uma vez), o servidor envia uma conversão com valor, horário de Brasília, número do pedido e e-mail/telefone em hash. Sem reenvio do que já foi enviado.
4. **Reprocessamento a cada 10 minutos**: até 5 tentativas com espera crescente; modo teste (validação sem registrar).
5. **Estorno/chargeback**: envia retratação da conversão.
6. **Painel /admin/google-conversoes**: pedidos pagos dos últimos 90 dias, status, erro, botões Reenviar e Exportar CSV no formato de importação do Google.
7. **Navegador**: Compra deixa de ser disparada pelo navegador (tags ficam para remarketing/visitas) — só depois que o envio pelo servidor for confirmado no Google.
8. **Privacidade**: política atualizada citando cookies de anúncio e dados em hash.

## Regras mantidas
- Clientes que recusaram cookies de anúncios no aviso regional não são enviados (LGPD e regra já salva).
- Checkout, Pix e webhooks não mudam de comportamento.

## O que você vai precisar fornecer
Developer token, Client ID/Secret e refresh token OAuth, ID da conta (sem hífens), ID da conta gerenciadora (se houver) e ID da ação de conversão. Vou abrir formulários seguros para cada um.

## Detalhes técnicos
- Envio por rota de servidor do projeto (não Edge Function), disparado pelo ponto único onde o pedido vira pago e por agendamento com segredo de cron.
- Google Ads API uploadClickConversions com partialFailure; um identificador por conversão (gclid > gbraid > wbraid); orderId para deduplicação; clique com menos de 90 dias.
- Migração com colunas, índice em status e sem acesso público.
- Testes para formato de data, escolha do click ID, hash, idempotência e regra de 90 dias.
