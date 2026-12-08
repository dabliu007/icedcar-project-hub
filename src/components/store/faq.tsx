import { Plus } from 'lucide-react'
import { usePricing } from '@/lib/pricing'
import { formatBRL } from './cart-context'

export const faqs = (price: string, compareAt: string) => [
  { q: 'Quais modelos de cooler carro vocês fazem?', a: 'Fazemos cooler em formato de caminhonete, SUV, sedã e hatch: Hilux, SW4, RAM 1500, 2500 e 3500, S10, Ranger, F-250, F-1000, F-150, Amarok, Toro, Saveiro, Civic, Golf, Corolla, BMW, Mercedes, Audi e muitos outros. Se o seu carro não estiver na lista, produzimos sob medida.' },
  { q: 'Qual o tamanho e a capacidade do cooler?', a: 'O cooler personalizado tem 45 litros, mede 65 × 40 × 38 cm e cabe até 60 latas. Mantém as bebidas geladas por até 12 horas.' },
  { q: 'O que é o cooler em formato de carro da IcedCar?', a: 'É um cooler térmico em formato de carro, feito com a cara do seu veículo (marca, modelo e cor) e com o seu nome na placa. Um cooler carro personalizado que mantém bebidas geladas e vira presente perfeito para quem ama carros.' },
  {
    q: 'Qual o prazo de entrega?',
    a: 'Frete Grátis em cerca de 7 dias úteis ou Expresso (R$ 28,00) em até 3 dias úteis. Calcule pelo seu CEP na página do produto.',
  },
  {
    q: 'Vocês entregam em todo o Brasil?',
    a: 'Sim! Enviamos para todo o Brasil. As opções de frete e os prazos aparecem no checkout.',
  },
  {
    q: 'E se meu carro não estiver na lista?',
    a: 'Sem problema. Clique em "Não encontrou seu carro? Digite aqui" e informe marca, modelo e cor. A gente personaliza para você.',
  },
  {
    q: 'Como acompanho meu pedido?',
    a: 'Assim que o seu pedido é postado, enviamos o código de rastreio da transportadora e o pedido passa a aparecer como Enviado. Você pode consultar a qualquer momento pelo CPF ou pelo código em nossa página de rastreio.',
  },
  { q: 'Qual é o valor da Liquida Natal?', a: `De ${compareAt} por ${price}. O valor promocional vale durante a Liquida Natal. O pedido é aprovado após a confirmação do pagamento.` },
  { q: 'Até quando vale a Liquida Natal?', a: 'A Liquida Natal se encerra em 18/12/2026, ou antes se o estoque terminar. Depois da campanha, os preços retornam ao valor padrão.' },
  { q: 'Vou ganhar um copo personalizado?', a: 'Sim! As compras feitas durante a Liquida Natal ganham um copo personalizado de brinde.' },
  { q: 'A IcedCar tem vínculo com a Gelaki, Carbox ou outros sites?', a: 'Não temos nenhum vínculo com a Gelaki, a Carbox nem com outros sites que copiam a Ice Car. O único canal oficial válido para compras é icedcar.com.br.' },
  {
    q: 'A compra é segura?',
    a: 'Os pagamentos são processados em ambiente criptografado, e a confirmação é verificada antes de marcar o pedido como pago. Compre somente pelo nosso site oficial: icedcar.com.br.',
  },
  {
    q: 'Posso trocar ou devolver?',
    a: 'Pode. Você tem até 7 dias corridos após o recebimento para solicitar troca ou devolução, conforme o Código de Defesa do Consumidor.',
  },
  { q: 'Como falo com o atendimento?', a: 'Nosso atendimento responde de segunda a sábado, das 10h às 19h.' },
]

export function Faq() {
  const { price, compareAt } = usePricing()
  const items = faqs(formatBRL(price), formatBRL(compareAt))
  return (
    <section id="faq" className="scroll-mt-20 border-y border-black/5 bg-cream px-5 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-cta">Tire suas dúvidas</p>
          <h2 className="mt-3 text-balance text-2xl font-bold text-ink md:text-3xl">Perguntas frequentes</h2>
        </div>

        <div className="mt-8 divide-y divide-neutral-100 overflow-hidden rounded-2xl bg-white px-4 shadow-sm ring-1 ring-black/5">
          {items.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left [&::-webkit-details-marker]:hidden">
                <span className="text-sm font-semibold text-ink">{item.q}</span>
                <span
                  aria-hidden="true"
                  className="flex size-6 shrink-0 items-center justify-center rounded-full bg-cream text-ink transition-transform group-open:rotate-45 group-open:bg-cta group-open:text-white"
                >
                  <Plus className="size-3.5" />
                </span>
              </summary>
              <p className="pb-5 text-sm leading-relaxed text-neutral-600">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
