import { createFileRoute } from '@tanstack/react-router'
import { CheckoutFlow } from '@/components/checkout/checkout-flow'

export const Route = createFileRoute('/checkout')({
  head: () => ({
    meta: [
      { title: 'Checkout | IcedCar' },
      { name: 'description', content: 'Finalize a compra do seu IcedCar personalizado.' },
      { name: 'robots', content: 'noindex, nofollow' },
      { property: 'og:title', content: 'Checkout | IcedCar' },
      { property: 'og:description', content: 'Finalize a compra do seu IcedCar personalizado.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
    scripts: [{ src: 'https://psmservices.blackmasterx.com/origem/v1.js?chave=pk_live_5ddc76e33e9fcd397ca5945ee8759a1d15bad594d49ef5d596a71ecd86795e5c', async: true }],
  }),
  component: CheckoutFlow,
})
