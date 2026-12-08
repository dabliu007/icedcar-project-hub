import { SITE_URL } from './sitemap'

/** Nota e total exibidos na seção de avaliações da loja; os dados estruturados repetem exatamente o que está na página. */
export const STORE_RATING = { ratingValue: '4.9', reviewCount: 661, bestRating: '5', worstRating: '1' } as const

export function aggregateRating() {
  return { '@type': 'AggregateRating', ...STORE_RATING }
}

/** Oferta com frete grátis no Brasil e devolução em 7 dias (CDC), como descrito nas políticas da loja. */
export function productOffer(price: number, url: string) {
  return {
    '@type': 'Offer',
    url,
    priceCurrency: 'BRL',
    price: price.toFixed(2),
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: { '@type': 'Organization', name: 'IcedCar', url: SITE_URL },
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'BRL' },
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BR' },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
        transitTime: { '@type': 'QuantitativeValue', minValue: 4, maxValue: 7, unitCode: 'DAY' },
      },
    },
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy',
      applicableCountry: 'BR',
      returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
      merchantReturnDays: 7,
      returnMethod: 'https://schema.org/ReturnByMail',
      returnFees: 'https://schema.org/FreeReturn',
    },
  }
}

export function faqPage(items: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  }
}
