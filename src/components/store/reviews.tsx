'use client'

import { useState } from 'react'
import Image from '@/lib/shims/image'
import { BadgeCheck, ChevronDown, Star } from 'lucide-react'
import { Stars } from './stars'

import hiluxSrx from '@/assets/hilux-srx.webp.asset.json'
import ram2500 from '@/assets/ram-2500.webp.asset.json'
import ram3500 from '@/assets/ram-3500.webp.asset.json'
import ram3500Unboxing from '@/assets/ram-3500-unboxing.webp.asset.json'
import ramMiniatura from '@/assets/ram-miniatura.webp.asset.json'
import amarok from '@/assets/amarok.webp.asset.json'
import bmwX1 from '@/assets/bmw-x1.webp.asset.json'
import porsche911 from '@/assets/porsche-911.webp.asset.json'
import fusca from '@/assets/fusca.webp.asset.json'

const distribution = [
  { stars: 5, count: 599 },
  { stars: 4, count: 41 },
  { stars: 3, count: 12 },
  { stars: 2, count: 6 },
  { stars: 1, count: 3 },
]
const totalReviews = 661

/** Quantos comentários aparecem antes do botão "Ver Mais Avaliações". */
const INITIAL_COUNT = 4
/** Quantos comentários aparecem a mais a cada toque no botão. */
const STEP_COUNT = 12

const reviews = [
  {
    name: 'Aldair Rodrigues',
    car: 'Toyota Hilux',
    image: '/media/testimonials/c8748634-591f-406c-a8e9-1c579d5fd17a.webp',
    text: 'Ficou top demais! Pedi inspirado na minha Hilux preta e quando chegou fiquei impressionado com o acabamento. Já virou a atração da garagem.',
  },
  {
    name: 'Alec Martins',
    car: 'VW Golf',
    image: '/media/testimonials/cf344acf-c8a9-4b41-86e5-75303626c6e9.webp',
    text: 'Quem gosta de Golf sabe que a gente é chato com os detalhes kkk, e o meu ficou muito bonito, placa com meu nome e tudo. Recomendo demais.',
  },
  {
    name: 'Lucas Ferreira',
    car: 'Honda Civic',
    image: '/media/testimonials/lucas-ferreira-civic.webp',
    text: 'Sou apaixonado no meu Civic e quando vi esse cooler já quis fazer um igual kkk. Chegou muito bem embalado e gela demais.',
  },
  {
    name: 'Rafael Pereira',
    car: 'Área gourmet',
    image: '/media/testimonials/eecd29bf-1ceb-4dfc-87ae-82681000cc9c.webp',
    text: 'A gente comprou pra deixar na nossa área de churrasco e ficou melhor do que imaginávamos kkk. Todo mundo que vem aqui pergunta onde compramos.',
  },
  {
    name: 'Bruno Almeida',
    car: 'RAM 2500',
    image: ram2500.url,
    text: 'Chegou em 3 dias úteis e veio super bem embalado. A réplica da minha RAM ficou idêntica, até os emblemas estão certos kkk.',
  },
  {
    name: 'Carlos Eduardo Moraes',
    car: 'Ford Ranger',
    image: '/media/testimonials/2a3cdf57-cbe1-4ede-9f7e-a1a8c267e367.webp',
    text: 'Fiz a personalização pelo WhatsApp, mandei a foto do meu Ranger e o projeto veio igualzinho. Aprovaram antes de fabricar, confiança total.',
  },
  {
    name: 'Diego Nascimento',
    car: 'Chevrolet S10',
    image: hiluxSrx.url,
    text: 'Presenteei meu pai com o cooler da S10 dele e ele não falou de outro assunto no churrasco. Valeu cada centavo.',
  },
  {
    name: 'Felipe Barros',
    car: 'VW Amarok',
    image: amarok.url,
    text: 'Gela de verdade! Deixei na caçamba da Amarok e no outro dia todo mundo da oficina já queria saber onde eu comprei kkk.',
  },
  {
    name: 'André Luiz Souza',
    car: 'Fiat Toro',
    image: ram3500.url,
    text: 'No início achei que era só enfeite, mas mantém gelado por horas mesmo. E o nome na placa ficou lindo.',
  },
  {
    name: 'Marcos Vinícius',
    car: 'VW Saveiro',
    image: ramMiniatura.url,
    text: 'Comprei de madrugada e o atendimento no WhatsApp respondeu na hora. Chegou antes do prazo e muito bem embalado.',
  },
  {
    name: 'Thiago Oliveira',
    car: 'Fiat Strada',
    image: ram3500Unboxing.url,
    text: 'Levei pra roça e virou o item oficial do galpão kkk. Já pedi um segundo pra minha camionete.',
  },
  {
    name: 'Jonathan Lima',
    car: 'Jeep Renegade',
    image: bmwX1.url,
    text: 'O cooler é robusto e a arte do Renegade ficou perfeita. Acompanhei a montagem por vídeo e é surreal o cuidado.',
  },
  {
    name: 'Wesley Cardoso',
    car: 'Toyota Corolla',
    image: porsche911.url,
    text: 'Fiz de presente pra minha esposa e ela amou. A placa com o nome dela foi o toque que faltava.',
  },
  {
    name: 'Paulo Henrique',
    car: 'VW Gol',
    image: fusca.url,
    text: 'Sou do clube do Gol aqui de Goiânia e todos os parceiros já pediram o link kkk. Produto nota mil.',
  },
  {
    name: 'Vinícius Teixeira',
    car: 'Oficina mecânica',
    image: '/media/testimonials/c8748634-591f-406c-a8e9-1c579d5fd17a.webp',
    text: 'Coloquei na recepção da oficina e os clientes acham que é decoração, mas tá cheio de bebida gelada kkk.',
  },
  {
    name: 'Renato Alves',
    car: 'Nissan Frontier',
    image: ram2500.url,
    text: 'A qualidade da miniatura da Frontier é impressionante, parece até pintada à mão. Chegou impecável.',
  },
  {
    name: 'Douglas Ferreira',
    car: 'Chevrolet Onix',
    image: '/media/testimonials/cf344acf-c8a9-4b41-86e5-75303626c6e9.webp',
    text: 'Todo o processo foi tranquilo: pagamento no Pix, WhatsApp com o projeto e entrega dentro do prazo. Recomendo.',
  },
  {
    name: 'Matheus Ribeiro',
    car: 'Honda HR-V',
    image: hiluxSrx.url,
    text: 'Comprei com medo de ser aquela foto enganosa de sempre, mas o produto real é melhor que o anúncio kkk.',
  },
  {
    name: 'Édson Carvalho',
    car: 'Fiat Uno',
    image: fusca.url,
    text: 'Fiz do meu Uno de garagem, todo mundo riu e depois todo mundo quis um kkk. Ficou estiloso demais.',
  },
  {
    name: 'Jorge Amâncio',
    car: 'Escritório',
    image: porsche911.url,
    text: 'Ficou no meu escritório e virou assunto de toda reunião. Cliente entra e já pergunta do cooler.',
  },
  {
    name: 'Fábio Júnior',
    car: 'RAM 3500',
    image: ram3500.url,
    text: 'A réplica da RAM 3500 veio perfeita e o gelo dura o dia inteiro na caixa. Melhor compra do ano.',
  },
  {
    name: 'Roberto Nakamura',
    car: 'Toyota Hilux SRX',
    image: hiluxSrx.url,
    text: 'Acompanhei tudo pelo WhatsApp, do projeto ao despacho. Chegou exatamente como aprovarmos. Nota 10.',
  },
  {
    name: 'Gustavo Prado',
    car: 'VW Fusca',
    image: fusca.url,
    text: 'Fiz do azul do meu Fusca e a cor veio idêntica. A galera do clube já fez a encomenda em bloco kkk.',
  },
  {
    name: 'Leandro Batista',
    car: 'Chácara',
    image: ramMiniatura.url,
    text: 'Uso nos almoços de domingo na chácara e nunca fica sem gelo. Super prático e bonito.',
  },
  {
    name: 'Daniel Moreira',
    car: 'BMW X1',
    image: bmwX1.url,
    text: 'Comprei achando que seria pequeno, mas cabe bastante bebida. E a arte da X1 ficou elegante.',
  },
  {
    name: 'César Augusto',
    car: 'Chevrolet S10',
    image: ram3500Unboxing.url,
    text: 'O suporte e a atenção da equipe fazem toda diferença. Corrigiram um detalhe da arte sem cobrar nada.',
  },
  {
    name: 'Rodrigo Menezes',
    car: 'Porsche 911',
    image: porsche911.url,
    text: 'Fiz inspirado no 911 do meu sócio e ele ficou com inveja kkk. Já tá fazendo o pedido dele.',
  },
  {
    name: 'Alex Sandro',
    car: 'VW Gol',
    image: '/media/testimonials/eecd29bf-1ceb-4dfc-87ae-82681000cc9c.webp',
    text: 'Chegou embalado com plástico bolha por toda parte, nada de amassado. Produto chegou perfeito.',
  },
  {
    name: 'Caio Vitor',
    car: 'Ford Ranger',
    image: '/media/testimonials/2a3cdf57-cbe1-4ede-9f7e-a1a8c267e367.webp',
    text: 'A placa com meu nome virou meu novo xodró kkk. Tiro foto com o cooler toda vez que sai pra roda.',
  },
  {
    name: 'Evandro Rocha',
    car: 'Fiat Strada',
    image: amarok.url,
    text: 'Uso no trabalho de entrega e no final do dia uma água gelada ali dentro salva. Excelente custo-benefício.',
  },
  {
    name: 'Samuel Duarte',
    car: 'Jeep Renegade',
    image: bmwX1.url,
    text: 'Fui o primeiro do meu grupo de amigos a comprar e hoje somos 4 com cooler personalizado kkk.',
  },
  {
    name: 'Igor Mendes',
    car: 'RAM 2500',
    image: ram2500.url,
    text: 'Acompanhei a montagem por vídeo e ver a mão de obra deles é um espetáculo. Chegou rápido e perfeito.',
  },
  {
    name: 'Kleber Antunes',
    car: 'Toyota Corolla',
    image: porsche911.url,
    text: 'Ganhei do meu filho no aniversário e me emocionei com o nome na placa. Presente inesquecível.',
  },
  {
    name: 'Marcelo Tavares',
    car: 'Nissan Frontier',
    image: hiluxSrx.url,
    text: 'Já é o segundo que compro, agora pro meu cunhado. Nunca decepciona, qualidade sempre a mesma.',
  },
  {
    name: 'Otávio Bastos',
    car: 'Porsche 911',
    image: ram3500.url,
    text: 'Exposição na vitrine da lanchonete e o cooler em cima do balcão kkk. Movimenta mais que promoção.',
  },
  {
    name: 'Ademir Corrêa',
    car: 'Área de lazer',
    image: '/media/testimonials/lucas-ferreira-civic.webp',
    text: 'Ficou o destaque da área de lazer do prédio. Os vizinhos já pediram o contato da loja.',
  },
]

function ReviewCard({ review }: { review: (typeof reviews)[number] }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <div className="relative aspect-[4/5] w-full bg-neutral-100">
        <Image
          src={review.image || '/placeholder.svg'}
          alt={`Foto enviada por ${review.name}`}
          fill
          sizes="(min-width: 768px) 25vw, 50vw"
          className="object-cover"
        />
        <span className="absolute bottom-2 left-2 max-w-[calc(100%-1rem)] truncate rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-ink shadow-sm">
          {review.car}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <Stars className="size-3" />
        <span className="sr-only">5 de 5 estrelas</span>
        <p className={`text-xs leading-relaxed text-neutral-700 ${expanded ? '' : 'line-clamp-3'}`}>
          {'“'}
          {review.text}
          {'”'}
        </p>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="self-start text-[11px] font-semibold text-neutral-400 hover:text-ink"
        >
          {expanded ? 'Mostrar menos' : 'Ler tudo'}
        </button>
        <div className="mt-auto pt-2">
          <h3 className="truncate text-xs font-bold text-ink">{review.name}</h3>
          <span className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-success">
            <BadgeCheck className="size-3" aria-hidden="true" />
            Compra verificada
          </span>
        </div>
      </div>
    </article>
  )
}

export function Reviews() {
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT)
  const visibleReviews = reviews.slice(0, visibleCount)
  const hasMore = visibleCount < reviews.length

  return (
    <section id="avaliacoes" className="scroll-mt-20 border-b border-black/5 bg-cream py-12">
      <div className="mx-auto max-w-5xl">
        <div className="px-5 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-cta">Quem comprou, aprovou</p>
          <h2 className="mt-2 text-balance text-2xl font-bold text-ink md:text-3xl">
            Mais de 600 apaixonados por carros já têm o seu
          </h2>
        </div>

        <div className="mx-5 mt-6 flex items-center gap-5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 md:mx-auto md:max-w-md">
          <div className="flex flex-col items-center gap-1">
            <span className="text-5xl font-bold leading-none text-ink">4,9</span>
            <Stars className="size-3.5" />
            <span className="text-[11px] text-neutral-500">{totalReviews} avaliações</span>
          </div>
          <ul className="flex flex-1 flex-col gap-1.5" aria-label="Distribuição das avaliações">
            {distribution.map((d) => (
              <li key={d.stars} className="flex items-center gap-2 text-xs text-neutral-600">
                <span className="w-2">{d.stars}</span>
                <Star className="size-3 fill-star text-star" aria-hidden="true" />
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-100">
                  <span
                    className="block h-full rounded-full bg-star"
                    style={{ width: `${Math.max((d.count / totalReviews) * 100, 3)}%` }}
                  />
                </span>
                <span className="w-7 text-right">{d.count}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 px-5 md:grid-cols-4">
          {visibleReviews.map((r) => (
            <ReviewCard key={r.name} review={r} />
          ))}
        </div>

        {hasMore && (
          <div className="mt-6 flex flex-col items-center gap-1.5 px-5">
            <button
              type="button"
              onClick={() => setVisibleCount((count) => Math.min(count + STEP_COUNT, reviews.length))}
              className="flex items-center gap-2 rounded-full border border-black/10 bg-white px-6 py-3 text-sm font-bold text-ink shadow-sm transition-colors hover:bg-neutral-50"
            >
              Ver Mais Avaliações
              <ChevronDown className="size-4" aria-hidden="true" />
              <span className="text-[11px] font-semibold text-neutral-400">
                {visibleCount}/{reviews.length}
              </span>
            </button>
            <p className="text-[11px] text-neutral-400">
              Faltam {reviews.length - visibleCount} para ver todas
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
