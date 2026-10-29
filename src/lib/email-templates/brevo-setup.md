# Brevo — ativação pendente

Conta conectada; plano gratuito confirmado: 300 envios/dia. Lista criada: IcedCar — Recuperação com consentimento. O site sincroniza apenas novos contatos que autorizam os lembretes. Leads históricos não têm consentimento registrado e não são importados.

A API pública documentada da Brevo não cria workflows. Os dois fluxos precisam ser montados e ativados em Automação na Brevo. Não há nenhum envio de recuperação ativo.

## Carrinho — máximo 2 mensagens

Entrada: evento personalizado `icedcar_cart_updated`. Não permitir entradas simultâneas nem reentrada ilimitada. Aguardar 1 hora; verificar ausência de nova atividade, `ICEDCAR_STATE=cart`, `ICEDCAR_CONSENT=true`, validade do link e contato não bloqueado. Enviar rascunho Carrinho 1. Aguardar mais 23 horas; repetir condições; enviar Carrinho 2. Saída global: `icedcar_pix_pending`, `icedcar_paid`, `icedcar_optout` ou descadastro.

## Pix — máximo 3 mensagens, somente com validade real

Entrada: `icedcar_pix_pending`. Não permitir reentrada para o mesmo pedido. Aguardar 30 minutos e enviar Pix 1; após mais 2h30, enviar Pix 2; enviar Pix 3 uma hora antes da expiração original, apenas se essa data ainda estiver no futuro e a mensagem 2 já foi enviada. Nunca inventar uma validade para completar três envios; códigos curtos podem receber menos mensagens.

Antes de cada envio: `ICEDCAR_STATE=pix`, autorização, ausência de bloqueio, validade real e pagamento ainda pendente. Configurar saída por `icedcar_paid`, `icedcar_optout` e descadastro. Não ativar enquanto a configuração não tiver verificação confiável de pagamento/expiração antes de cada mensagem; evento de pagamento tem atualização imediata, mas falhas de conexão precisam de reconciliação.

Link: `{{ contact.ICEDCAR_LINK }}`. Primeira palavra do nome: `{{ contact.NOME }}`. Incluir link de descadastro da Brevo em todas as mensagens. Usar textos em recovery-drafts.md, sem promessas artificiais.

## Bloqueios de ativação

- Configurar e autenticar o remetente do domínio da loja na Brevo; o único remetente listado é Gmail. Verificação Lovable não autentica o domínio automaticamente na Brevo.
- Montar workflows e condições de saída na interface Brevo (não expostos pela API documentada).
- Publicar o site mediante pedido explícito e testar uma sequência com conta controlada, inclusive pagamento e descadastro.
- Implementar reconciliação durável de falhas e confirmação autoritativa antes de cada envio; não depender apenas do envio inicial do evento para afirmar automação completa.