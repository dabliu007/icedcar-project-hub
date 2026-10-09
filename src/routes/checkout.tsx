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
  }),
  component: CheckoutFlow,
})
