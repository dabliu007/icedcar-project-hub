import { createFileRoute, notFound } from '@tanstack/react-router'
import { PolicyHeader } from '@/components/policies/policy-header'
import { PolicyNav } from '@/components/policies/policy-nav'
import { PolicyContent } from '@/components/policies/policy-content'
import { SiteFooter } from '@/components/store/site-footer'
import { usePaymentBeneficiary } from '@/lib/payment-beneficiary'
import { getPolicy } from '@/lib/policies'

export const Route = createFileRoute('/politicas/$slug')({
  loader: ({ params }) => {
    const policy = getPolicy(params.slug)
    if (!policy) throw notFound()
    return { slug: policy.slug }
  },
  head: ({ loaderData }) => {
    const policy = loaderData ? getPolicy(loaderData.slug) : undefined
    const title = policy ? `${policy.title} | IcedCar` : 'Políticas | IcedCar'
    const description = policy?.description ?? 'Políticas da loja IcedCar.'
    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:type', content: 'article' },
        { property: 'og:url', content: `https://icedcar.com.br/politicas/${loaderData?.slug ?? ''}` },
        { name: 'twitter:card', content: 'summary' },
      ],
      links: [{ rel: 'canonical', href: `https://icedcar.com.br/politicas/${loaderData?.slug ?? ''}` }],
    }
  },
  component: PolicyPage,
})

function PolicyPage() {
  const { slug } = Route.useLoaderData()
  const beneficiary = usePaymentBeneficiary()
  const policy = getPolicy(slug, beneficiary)
  if (!policy) return null
  return (
    <>
      <PolicyHeader />
      <main className="bg-neutral-50 text-ink">
        <PolicyNav activeSlug={policy.slug} />
        <PolicyContent policy={policy} />
      </main>
      <SiteFooter />
    </>
  )
}
