'use client'

import { useState } from 'react'
import Image from '@/lib/shims/image'
import { BadgeCheck, Star } from 'lucide-react'
import { Stars } from './stars'
import { ScrollRail } from './scroll-rail'

const distribution = [
  { stars: 5, count: 599 },
  { stars: 4, count: 41 },
  { stars: 3, count: 12 },
  { stars: 2, count: 6 },
  { stars: 1, count: 3 },
]
const totalReviews = 661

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
]

function ReviewCard({ review }: { review: (typeof reviews)[number] }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <article className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/5">
      <div className="relative aspect-square w-full bg-neutral-100">
        <Image
          src={review.image || '/placeholder.svg'}
          alt={`Foto enviada por ${review.name}`}
          fill
          sizes="(min-width: 768px) 25vw, 46vw"
          className="object-cover"
        />
        <span className="absolute bottom-1.5 left-1.5 max-w-[calc(100%-0.75rem)] truncate rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-semibold text-ink shadow-sm md:text-[10px]">
          {review.car}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2 md:gap-1.5 md:p-3">
        <Stars className="size-3" />
        <span className="sr-only">5 de 5 estrelas</span>
        <p
          className={`text-[11px] leading-snug text-neutral-700 md:text-xs md:leading-relaxed ${
            expanded ? '' : 'line-clamp-2 md:line-clamp-3'
          }`}
        >
          {'“'}
          {review.text}
          {'”'}
        </p>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="self-start text-[10px] font-semibold text-neutral-400 hover:text-ink md:text-[11px]"
        >
          {expanded ? 'Mostrar menos' : 'Ler tudo'}
        </button>
        <div className="mt-auto pt-1 md:pt-2">
          <h3 className="truncate text-[11px] font-bold text-ink md:text-xs">{review.name}</h3>
          <span className="mt-0.5 flex items-center gap-1 text-[9px] font-semibold text-success md:text-[10px]">
            <BadgeCheck className="size-3" aria-hidden="true" />
            Compra verificada
          </span>
        </div>
      </div>
    </article>
  )
}

export function Reviews() {
  return (
    <section id="avaliacoes" className="scroll-mt-20 border-b border-black/5 bg-white py-6 md:bg-cream md:py-12">
      <div className="mx-auto max-w-5xl">
        <div className="px-5 text-center">
          <h2 className="mt-1 text-balance text-xl font-bold text-ink md:text-3xl">Avaliações de clientes</h2>
        </div>

        <div className="mx-5 mt-4 flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-3 md:mx-auto md:max-w-md md:gap-5 md:p-4">
          <div className="flex flex-1 items-center gap-3 md:flex-col md:items-center md:gap-1 md:flex-none">
            <span className="text-2xl font-bold leading-none text-ink md:text-5xl">4,9</span>
            <div className="flex flex-col gap-0.5 md:items-center">
              <Stars className="size-3.5" />
              <span className="text-[11px] text-neutral-500">{totalReviews} avaliações</span>
            </div>
          </div>
          <ul className="hidden flex-1 flex-col gap-1.5 md:flex" aria-label="Distribuição das avaliações">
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

        <ScrollRail
          label="Avaliações de clientes"
          className="mt-4 md:mt-6 md:grid md:grid-cols-4 md:overflow-visible md:px-0"
        >
          {reviews.map((r) => (
            <li key={r.name} className="w-[calc(50%-0.5rem)] shrink-0 snap-start md:w-auto">
              <ReviewCard review={r} />
            </li>
          ))}
        </ScrollRail>
      </div>
    </section>
  )
}
