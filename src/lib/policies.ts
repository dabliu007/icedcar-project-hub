import { PAYMENT_BENEFICIARY, PAYMENT_BENEFICIARY_ROLE } from '@/lib/payment-beneficiary'

export const STORE_INFO = {
  name: 'IcedCar',
  email: 'sac@icecar.com.br',
  hours: 'Segunda a sexta, das 9h às 18h (exceto feriados)',
  legalName: 'ICE CAR LTDA',
  tradeName: 'Ice Car',
  cnpj: '58.286.883/0001-28',
  cnpjDigits: '58286883000128',
  stateRegistration: '151.761.570.112',
  stateRegistrationUf: 'SP',
  openedAt: '29/11/2024',
  openedAtIso: '2024-11-29',
  size: 'Empresa de Pequeno Porte',
  legalNature: 'Sociedade Empresária Limitada',
  capital: 'R$ 60.000,00',
  entityType: 'Matriz',
  status: 'Ativa',
  statusSince: '29/11/2024',
  address: {
    street: 'Alameda Sto Amaro, 399',
    district: 'Santo Amaro',
    city: 'São Paulo',
    state: 'SP',
    zip: '04745-000',
  },
  updatedAt: '17 de outubro de 2026',
}

export const STORE_ADDRESS_LINE = `${STORE_INFO.address.street} - ${STORE_INFO.address.district}, ${STORE_INFO.address.city} - ${STORE_INFO.address.state}, CEP ${STORE_INFO.address.zip}`

export type PolicySection = {
  heading: string
  paragraphs?: string[]
  items?: string[]
}

export type Policy = {
  slug: string
  title: string
  shortTitle: string
  description: string
  summary: string[]
  sections: PolicySection[]
}

export const policies: Policy[] = [
  {
    slug: 'privacidade',
    title: 'Política de Privacidade',
    shortTitle: 'Privacidade',
    description:
      'Como a IcedCar coleta, usa e protege seus dados pessoais, em conformidade com a Lei Geral de Proteção de Dados (LGPD).',
    summary: [
      'Usamos seus dados para o pedido, atendimento e medição publicitária conforme suas preferências.',
      'Não vendemos nem alugamos seus dados para ninguém.',
      'O pagamento disponível é Pix; não coletamos dados de cartão.',
    ],
    sections: [
      {
        heading: 'Quem é o responsável pelos seus dados',
        paragraphs: [
          `O controlador dos dados pessoais tratados neste site é a ${STORE_INFO.legalName} (nome fantasia ${STORE_INFO.tradeName}), inscrita no CNPJ ${STORE_INFO.cnpj}, com sede na ${STORE_ADDRESS_LINE}.`,
        ],
      },
      {
        heading: 'Quais dados coletamos',
        paragraphs: ['Coletamos somente o necessário para concluir sua compra e oferecer um bom atendimento:'],
        items: [
          'Dados de identificação: nome completo e CPF (exigido para emissão de nota fiscal).',
          'Dados de contato: e-mail e telefone/WhatsApp.',
          'Endereço de entrega.',
          'Informações de personalização do produto, como modelo do carro e nome da placa.',
          'Dados de navegação, como páginas visitadas e tipo de dispositivo, coletados por cookies.',
          'Google Ads: cookies e identificadores de clique (GCLID, GBRAID e WBRAID), número do pedido, data do pagamento confirmado, valor e moeda podem ser compartilhados com o Google para medir conversões e otimizar anúncios. Guardamos esses identificadores em cookie próprio e no navegador por até 90 dias, e nosso servidor envia ao Google cada venda paga confirmada pelo meio de pagamento; não enviamos nome, CPF, e-mail, telefone ou endereço nessa integração.',
          'TikTok: páginas visitadas sem dados pessoais na URL, produto, valor, moeda, carrinho, início do pagamento e compra confirmada, identificador do evento, IP e navegador são compartilhados com o TikTok por meio do Pixel e da API de Eventos para medir e otimizar anúncios. Não enviamos nome, e-mail, telefone ou CPF ao TikTok nesta integração.',
          'Meta Platforms (Facebook/Instagram): páginas vistas, produto, carrinho, início de checkout, informação de pagamento, Pix gerado e compra confirmada, valor, moeda, número do pedido, IP, navegador e cookies _fbp/_fbc são compartilhados pelo Pixel e pela API de Conversões para medir e otimizar anúncios, conforme sua escolha de publicidade. Compra só é enviada depois do pagamento confirmado, com o mesmo identificador no navegador e servidor para evitar duplicações, mesmo se você não retornar ao site. Não enviamos nome, CPF, e-mail ou telefone nessa integração. O envio pelo servidor recupera eventos autorizados que o navegador não enviou, não eventos recusados. Você pode recusar ou retirar sua autorização em Configurações de cookies, no rodapé; a retirada bloqueia novos envios e tentativas pendentes sem afetar sua compra.',
        ],
      },
      {
        heading: 'Para que usamos seus dados',
        items: [
          'Processar, produzir e entregar o seu pedido.',
          'Enviar confirmações, atualizações de status e código de rastreio.',
          'Prestar atendimento e resolver solicitações de troca ou devolução.',
          'Emitir nota fiscal e cumprir obrigações legais.',
          'Enviar novidades e ofertas, somente se você autorizar. Você pode cancelar a qualquer momento.',
        ],
      },
      {
        heading: 'Pagamentos e segurança',
        paragraphs: [
          'Todo o site é protegido por certificado SSL, que criptografa os dados trocados entre o seu navegador e nossos servidores.',
          `O pagamento disponível neste site é Pix, processado por ${PAYMENT_BENEFICIARY}, ${PAYMENT_BENEFICIARY_ROLE}. Cartão de crédito não está disponível e o site não coleta dados de cartão. Confira o valor e o beneficiário no aplicativo do seu banco antes de confirmar.`,
        ],
      },
      {
        heading: 'Compartilhamento de dados',
        paragraphs: ['Compartilhamos dados apenas com parceiros essenciais para a operação, na medida do necessário:'],
        items: [
          'Transportadoras e Correios, para realizar a entrega.',
          'Intermediadores de pagamento, para processar a cobrança.',
          'Autoridades públicas, quando exigido por lei ou ordem judicial.',
          'Google, TikTok e Meta Platforms para as finalidades publicitárias descritas nesta política. Esses serviços podem tratar dados fora do Brasil; aplicam-se as obrigações de proteção de dados e os mecanismos de transferência internacional cabíveis.',
        ],
      },
      {
        heading: 'Cookies',
        paragraphs: [
          'Google Ads: o aviso de publicidade aparece nas regiões que exigem consentimento e quando a localização não é resolvida. Até uma escolha, a medição fica bloqueada nessas regiões. Nas demais, a medição pode funcionar sem aviso, respeitando recusas e o sinal Global Privacy Control. Configurações de cookies, no rodapé, permite aceitar, recusar ou retirar a autorização sem afetar a compra. Guardamos a versão do aviso, data, região e histórico de escolhas, preservando a evidência de aceitação após uma retirada. A importação verifica a permissão registrada no pedido, no pagamento e a escolha mais recente; não reenvia eventos que foram bloqueados nem exporta pedidos antigos sem esse registro.',
          'O TikTok não é carregado e seus eventos não são enviados em países que exigem autorização prévia ou quando a localização não pode ser confirmada. Sem aviso de consentimento nessas regiões, a medição permanece desativada. Em outras regiões, respeitamos a recusa expressa e o sinal Global Privacy Control quando disponível.',
          'O controle de publicidade TikTok abaixo permite desativar a medição neste navegador sem afetar a compra. A escolha é guardada em cookie por até um ano e pode ser alterada nesta página. Eventos bloqueados não são reenviados após uma alteração de escolha.',
          'Utilizamos cookies para manter seu carrinho, entender como o site é usado e melhorar sua experiência. Você pode desativá-los nas configurações do seu navegador, mas algumas funções podem deixar de funcionar.',
        ],
      },
      {
        heading: 'Seus direitos (LGPD)',
        paragraphs: ['De acordo com a Lei nº 13.709/2018, você pode, a qualquer momento:'],
        items: [
          'Confirmar se tratamos seus dados e solicitar acesso a eles.',
          'Corrigir dados incompletos, inexatos ou desatualizados.',
          'Solicitar a exclusão dos dados, exceto quando a guarda for exigida por lei.',
          'Revogar o consentimento para o recebimento de comunicações.',
          'Opor-se ao tratamento publicitário e solicitar informações pelo atendimento. Para TikTok, use também o controle disponível nesta página.',
        ],
      },
      {
        heading: 'Por quanto tempo guardamos',
        paragraphs: [
          'Mantemos os dados pelo tempo necessário para cumprir as finalidades descritas e as obrigações legais, como as fiscais. Após esse período, eles são excluídos ou anonimizados.',
        ],
      },
    ],
  },
  {
    slug: 'reembolso',
    title: 'Política de Troca, Devolução e Reembolso',
    shortTitle: 'Reembolso',
    description:
      'Prazos e etapas para solicitar troca, devolução ou reembolso de compras feitas na IcedCar, conforme o Código de Defesa do Consumidor.',
    summary: [
      '7 dias corridos após o recebimento para desistir da compra.',
      'Produto com defeito? Trocamos ou devolvemos 100% do valor.',
      'Reembolso no Pix em até 5 dias úteis ou estorno no cartão.',
    ],
    sections: [
      {
        heading: 'Atenção: pedidos realizados antes do dia 12/10/2026 são oriundos de golpes',
        paragraphs: [
          'Nosso estoque retornou no dia 12/10/2026 e somente então foram abertas as vendas através dos canais oficiais.',
          'Se você não comprou através do icedcar.com.br, infelizmente caiu em uma fraude e não nos responsabilizamos por compras feitas em canais não oficiais.',
          'As medidas cabíveis já foram tomadas e estão sendo acompanhadas pela Polícia Civil.',
        ],
      },
      {
        heading: 'Atenção: golpistas estão copiando a IcedCar',
        paragraphs: [
          'Estamos sendo vítimas de golpistas que copiam a marca, as fotos e os anúncios da IcedCar para aplicar golpes em consumidores. A compra segura do seu cooler personalizado acontece somente aqui, no site oficial https://icedcar.com.br. Desconfie de outras lojas, anúncios e perfis que usem nosso nome, nossas fotos ou nossos vídeos — em especial os que pedem pagamento por Pix ou transferência para conta de terceiros.',
          'Se você já comprou em um desses sites falsos e não recebeu o seu pedido, aja o quanto antes: entre em contato direto com a Instituição de Pagamento por onde fez o pagamento e solicite o MED (Mecanismo Especial de Devolução), mecanismo oficial para contestar transferências via Pix em casos de golpe. Quanto mais rápido abrir o pedido, maiores as chances de recuperar o valor. Também recomendamos registrar um boletim de ocorrência. Em caso de dúvida, fale com o nosso atendimento oficial pelo e-mail ' + STORE_INFO.email + '.',
        ],
      },
      {
        heading: 'Direito de arrependimento',
        paragraphs: [
          'Conforme o artigo 49 do Código de Defesa do Consumidor, você pode desistir da compra em até 7 dias corridos, contados a partir da data de recebimento do produto.',
          'Para isso, o produto deve estar sem sinais de uso, com todos os acessórios e, de preferência, na embalagem original. O frete de devolução nesse caso é por nossa conta.',
        ],
      },
      {
        heading: 'Produto com defeito ou avariado',
        paragraphs: [
          'Se o seu IcedCar chegar com defeito de fabricação ou avaria, entre em contato e envie fotos ou um vídeo. Para produtos duráveis, o prazo legal para reclamar de vícios aparentes é de 90 dias após o recebimento; em vícios ocultos, começa quando o problema é identificado. Isso não reduz o direito de arrependimento de 7 dias.',
          'Após a análise, você escolhe: troca por um produto novo ou reembolso integral. Todo o custo do envio fica por nossa conta.',
        ],
      },
      {
        heading: 'Garantia',
        paragraphs: [
          'Nossos produtos possuem garantia legal de 90 dias para vícios de produtos duráveis, conforme o Código de Defesa do Consumidor. A garantia não cobre danos causados por mau uso, quedas, exposição a fontes de calor ou desgaste natural.',
        ],
      },
      {
        heading: 'Produtos personalizados',
        paragraphs: [
          'Como cada IcedCar é personalizado com o modelo do seu carro e o nome da sua placa, pedimos que revise as informações com atenção antes de finalizar a compra. Erros de digitação informados pelo cliente não caracterizam defeito, mas você ainda pode exercer o direito de arrependimento dentro do prazo legal.',
        ],
      },
      {
        heading: 'Como solicitar',
        items: [
          'Envie um e-mail para o nosso atendimento com o número do pedido e o motivo da solicitação.',
          'Nossa equipe responde em até 2 dias úteis com as instruções e o código de postagem.',
          'Leve o produto embalado a uma agência dos Correios e informe o código recebido.',
          'Assim que o produto chegar e for conferido, liberamos a troca ou o reembolso.',
        ],
      },
      {
        heading: 'Prazos de reembolso',
        items: [
          'Pix: devolução na mesma chave de origem em até 5 dias úteis após o recebimento do produto.',
          'Cartão de crédito: solicitamos o estorno à operadora em até 5 dias úteis. O valor aparece em até 2 faturas, conforme o seu banco.',
        ],
      },
    ],
  },
  {
    slug: 'termos',
    title: 'Termos de Uso',
    shortTitle: 'Termos de uso',
    description: 'Regras e condições para utilização do site e compra de produtos da IcedCar.',
    summary: [
      'Ao comprar, você concorda com estes termos e com nossas políticas.',
      'Preços e promoções podem mudar sem aviso, mas o valor do seu pedido é garantido.',
      'Todo o conteúdo do site pertence à IcedCar.',
    ],
    sections: [
      {
        heading: 'Atenção: pedidos realizados antes do dia 12/10/2026 são oriundos de golpes',
        paragraphs: [
          'Nosso estoque retornou no dia 12/10/2026 e somente então foram abertas as vendas através dos canais oficiais.',
          'Se você não comprou através do icedcar.com.br, infelizmente caiu em uma fraude e não nos responsabilizamos por compras feitas em canais não oficiais.',
          'As medidas cabíveis já foram tomadas e estão sendo acompanhadas pela Polícia Civil.',
        ],
      },
      {
        heading: 'Aceitação',
        paragraphs: [
          'Ao acessar este site ou realizar uma compra, você declara que leu e concorda com estes Termos de Uso, com a Política de Privacidade e com as demais políticas da loja.',
        ],
      },
      {
        heading: 'Cadastro e informações',
        paragraphs: [
          'Você é responsável pela veracidade dos dados informados no checkout, incluindo endereço de entrega e dados de personalização. Informações incorretas podem atrasar ou impedir a entrega.',
        ],
      },
      {
        heading: 'Preços, promoções e pagamento',
        items: [
          'Os preços são exibidos em reais (R$) e podem ser alterados sem aviso prévio. O valor confirmado no momento da compra é o que vale para o seu pedido.',
          'Promoções e cupons têm prazo de validade e não são cumulativos, salvo indicação contrária.',
          'O método de pagamento disponível é Pix à vista. Cartão de crédito não está disponível; não solicitamos seus dados de cartão.',
          'O pedido só entra em produção após a confirmação do pagamento.',
        ],
      },
      {
        heading: 'Imagens dos produtos',
        paragraphs: [
          'As imagens são ilustrativas e buscamos representar o produto com a maior fidelidade possível. Pequenas variações de cor podem ocorrer em função da tela do seu dispositivo.',
        ],
      },
      {
        heading: 'Propriedade intelectual',
        paragraphs: [
          'Marca, logotipo, textos, fotos, vídeos e o design deste site são de propriedade da IcedCar e não podem ser copiados ou reproduzidos sem autorização prévia por escrito.',
        ],
      },
      {
        heading: 'Uso adequado',
        paragraphs: [
          'É proibido utilizar o site para fins ilícitos, tentar acessar áreas restritas ou realizar compras fraudulentas. Pedidos suspeitos podem ser cancelados e o valor integralmente devolvido.',
        ],
      },
      {
        heading: 'Alterações e foro',
        paragraphs: [
          'Estes termos podem ser atualizados a qualquer momento, e a versão vigente estará sempre disponível nesta página. Eventuais conflitos serão resolvidos conforme a legislação brasileira, no foro do domicílio do consumidor.',
        ],
      },
    ],
  },
  {
    slug: 'entrega',
    title: 'Política de Entrega',
    shortTitle: 'Entrega',
    description: 'Prazos, formas de envio e rastreamento dos pedidos da IcedCar para todo o Brasil.',
    summary: [
      'Enviamos para todo o Brasil com código de rastreio.',
      'Frete Grátis: cerca de 7 dias úteis. Expresso: até 3 dias úteis.',
      'O prazo começa a contar após a confirmação do pagamento.',
    ],
    sections: [
      {
        heading: 'Atenção: pedidos realizados antes do dia 12/10/2026 são oriundos de golpes',
        paragraphs: [
          'Nosso estoque retornou no dia 12/10/2026 e somente então foram abertas as vendas através dos canais oficiais.',
          'Se você não comprou através do icedcar.com.br, infelizmente caiu em uma fraude e não nos responsabilizamos por compras feitas em canais não oficiais.',
          'As medidas cabíveis já foram tomadas e estão sendo acompanhadas pela Polícia Civil.',
        ],
      },
      {
        heading: 'Atenção: golpistas estão copiando a IcedCar',
        paragraphs: [
          'Estamos sendo vítimas de golpistas que copiam a marca, as fotos e os anúncios da IcedCar para aplicar golpes em consumidores. A compra segura do seu cooler personalizado acontece somente aqui, no site oficial https://icedcar.com.br. Desconfie de outras lojas, anúncios e perfis que usem nosso nome, nossas fotos ou nossos vídeos — em especial os que pedem pagamento por Pix ou transferência para conta de terceiros.',
          'Se você já comprou em um desses sites falsos e não recebeu o seu pedido, aja o quanto antes: entre em contato direto com a Instituição de Pagamento por onde fez o pagamento e solicite o MED (Mecanismo Especial de Devolução), mecanismo oficial para contestar transferências via Pix em casos de golpe. Quanto mais rápido abrir o pedido, maiores as chances de recuperar o valor. Também recomendamos registrar um boletim de ocorrência. Em caso de dúvida, fale com o nosso atendimento oficial pelo e-mail ' + STORE_INFO.email + '.',
        ],
      },
      {
        heading: 'Formas de envio',
        items: [
          'Frete Grátis: sem custo, com prazo de cerca de 7 dias úteis.',
          'Expresso: R$ 28,00, com prazo de até 3 dias úteis.',
        ],
        paragraphs: ['Você escolhe a forma de envio no checkout, onde também aparece o prazo calculado para o seu CEP.'],
      },
      {
        heading: 'Quando o prazo começa',
        paragraphs: [
          'O prazo de entrega começa a contar a partir da confirmação do pagamento via Pix. O prazo aplicável ao CEP e à modalidade escolhida aparece na finalização da compra.',
          'Como cada peça é personalizada, o pedido passa por produção e conferência antes de ser postado, etapa já incluída no prazo informado.',
        ],
      },
      {
        heading: 'Rastreamento',
        paragraphs: [
          'O código de rastreio é gerado automaticamente após a aprovação do pagamento e fica disponível na confirmação da compra. O envio está previsto para o próximo dia útil até o fim do dia. Acompanhe as atualizações na página de rastreio do site pelo código ou CPF da compra.',
        ],
      },
      {
        heading: 'Endereço e recebimento',
        items: [
          'Confira o endereço com atenção no checkout. Alterações só são possíveis antes da postagem.',
          'Qualquer pessoa no endereço pode receber o pedido.',
          'Se não houver ninguém para receber, os Correios fazem novas tentativas ou deixam o pedido disponível para retirada na agência mais próxima.',
          'Pedidos devolvidos ao remetente por endereço incorreto ou não retirados podem ser reenviados mediante novo pagamento do frete.',
        ],
      },
      {
        heading: 'Atrasos e extravios',
        paragraphs: [
          'Em períodos de alta demanda, greves ou eventos climáticos, os prazos dos Correios podem sofrer alterações. Se o seu pedido estiver atrasado ou o rastreio parar de atualizar, fale com a gente: acompanhamos o caso até a solução e, em caso de extravio, enviamos um novo produto sem custo.',
        ],
      },
      {
        heading: 'Recebeu com avaria?',
        paragraphs: [
          'Se a embalagem chegar violada ou danificada, registre fotos e entre em contato assim que possível. Os direitos e prazos legais para reclamação permanecem preservados; consulte a política de troca e reembolso.',
        ],
      },
    ],
  },
]

export function getPolicy(slug: string, beneficiary = PAYMENT_BENEFICIARY) {
  const policy = policies.find((p) => p.slug === slug)
  if (!policy) return undefined
  return { ...policy, sections: policy.sections.map(section => ({ ...section,
    ...(section.paragraphs ? { paragraphs: section.paragraphs.map(text => text.replace(`processado por ${PAYMENT_BENEFICIARY},`, `processado por ${beneficiary},`)) } : {}),
  })) }
}
