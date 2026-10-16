# Nova experiência mobile da IcedCar

Objetivo: loja automotiva simples e real no celular, sem cara de landing page. Checkout, Pix, frete, personalização, placa no checkout, oferta de saída e pixels continuam funcionando exatamente como hoje.

## Ordem das seções no celular (home)

```text
1. Cabeçalho (máx. 60px): logo, carrinho. Sem faixa de cronômetro.
2. Galeria principal: fotos quadradas grandes, deslizar com o dedo, contador "1/4".
3. Bloco do produto:
   - Título curto (sem caixa alta)
   - Nota e nº de avaliações em uma linha
   - Preço: de R$ 319,90 por R$ 247,00 no Pix
   - Linha única: "Placa com seu nome de brinde"
4. Personalização compacta (um passo por vez):
   Passo 1 Carro (categoria > marca > modelo > ano)
   Passo 2 Parte  ·  Passo 3 Cor
   Indicador "Passo 1 de 3", botão Voltar/Continuar
5. Botão principal laranja "Comprar agora" (único botão laranja da página)
6. Uma linha de informações: frete, pagamento seguro, garantia 7 dias
   (aparece só aqui, sem repetir em outras seções)
7. Galeria horizontal "Como você vai receber" (unboxing de clientes)
8. Galeria horizontal "Famosos que já compraram"
9. Avaliações: 3 visíveis + "Ver todas", fotos em faixa horizontal
10. Acordeões: Ficha técnica · Como é feito · Perguntas frequentes · Políticas
11. Rodapé enxuto (contato, endereço, links de políticas)
```

Barra fixa de compra: preço + botão "Comprar", fina, aparece apenas quando o botão principal sai da tela e some quando o teclado está aberto ou um campo está em foco.

## O que sai ou é simplificado no celular

- Faixa de cronômetro do topo e selos/banners promocionais repetidos
- Faixa rolante de benefícios e tabela de comparação (vira, no máximo, um item do acordeão)
- Grades grandes de fotos (viram faixas horizontais)
- Degradês, brilhos, sombras fortes, cartões decorativos e excesso de CAIXA ALTA
- Textos de venda exagerados reescritos em tom direto

## Padrões visuais

- Margens laterais de 16px; espaçamento entre seções reduzido (~32px)
- Áreas de toque de no mínimo 44px
- Fundo claro liso, bordas finas, laranja só no botão principal
- Nenhum elemento mais largo que a tela (sem rolagem lateral)

## Etapas de implementação (incrementais)

1. Cabeçalho, remoção do cronômetro e limpeza visual geral
2. Galeria + bloco do produto + botão principal
3. Personalizador em passos (no celular; a lógica de escolha não muda)
4. Barra fixa inteligente
5. Galerias horizontais, avaliações e acordeões
6. Checkout: revisar a digitação da placa com o teclado aberto (campo visível, sem barra sobreposta)
7. Testes em 320, 360, 390 e 430px: rolagem lateral, compra completa até o Pix, placa no checkout

O computador mantém o layout atual, exceto ajustes compartilhados inevitáveis.

## Detalhes técnicos

- Mudanças de apresentação apenas; `pricing.ts`, rotas `/api/*`, cart context, checkout-flow, exit-offer e scripts de rastreamento não são alterados.
- Personalizador em passos via estado local em `product-purchase.tsx` visível só em `< md`; mesmo estado de seleção já existente.
- Barra fixa com IntersectionObserver no botão principal + escuta de `focusin`/`visualViewport` para esconder com teclado aberto.
- Acordeões com o componente shadcn `Accordion`; galerias horizontais com `overflow-x-auto snap-x` dentro de container `min-w-0`.
- Verificação com Playwright nas 4 larguras checando `scrollWidth <= clientWidth`.
