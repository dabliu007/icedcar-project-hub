'use client'

import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { ChristmasLogo } from '@/components/store/christmas-decorations'
import { FooterSeals } from '@/components/store/footer-seals'
import { STORE_ADDRESS_LINE, STORE_INFO } from '@/lib/policies'
import { CAR_PAGES } from '@/lib/car-pages'
import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { openAdSettings } from '@/lib/google-ad-consent'

const mainLinks = [
  { label: 'Comprar agora', href: '/#comprar' },
  { label: 'Nossos produtos', href: '/#produto' },
  { label: 'Avaliações', href: '/#avaliacoes' },
  { label: 'Quem somos', href: '/#quem-somos' },
  { label: 'Perguntas frequentes', href: '/#faq' },
]
const helpLinks = [
  { label: 'Rastrear pedido', href: '/rastreio' },
  { label: 'Trocas e devoluções', href: '/politicas/reembolso' },
  { label: 'Prazos de entrega', href: '/politicas/entrega' },
  { label: 'Privacidade e dados', href: '/politicas/privacidade' },
  { label: 'Termos de uso', href: '/politicas/termos' },
]
const legalLinks = [
  { label: 'Política de privacidade', href: '/politicas/privacidade' },
  { label: 'Política de reembolso', href: '/politicas/reembolso' },
  { label: 'Termos de uso', href: '/politicas/termos' },
  { label: 'Política de entrega', href: '/politicas/entrega' },
]

export function SiteFooter() {
  const [subscribed, setSubscribed] = useState(false)

  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto max-w-5xl px-6 pt-12 pb-8">
        <ChristmasLogo white imageClassName="w-28" />

        <div className="mt-6 md:flex md:items-end md:justify-between md:gap-10">
          <div>
            <h2 className="text-2xl font-bold">Seu carro, sua resenha.</h2>
            <p className="mt-3 text-sm text-white/80">Receba novidades e ofertas da IcedCar no seu e-mail.</p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setSubscribed(true)
            }}
            className="mt-6 flex h-14 w-full items-center rounded-xl border border-white/20 pr-2 pl-5 md:mt-0 md:max-w-sm"
          >
            <label htmlFor="newsletter" className="sr-only">
              E-mail
            </label>
            <input
              id="newsletter"
              type="email"
              required
              placeholder={subscribed ? 'Inscrição confirmada!' : 'E-mail'}
              disabled={subscribed}
              className="h-full flex-1 bg-transparent text-sm text-white placeholder:text-white/70 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Inscrever"
              disabled={subscribed}
              className="flex size-10 items-center justify-center rounded-lg hover:bg-white/10"
            >
              <ArrowRight className="size-5" />
            </button>
          </form>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-3">
          <nav aria-label="Menu principal">
            <h3 className="font-bold">Menu principal</h3>
            <ul className="mt-4 flex flex-col gap-3 text-sm text-white/80">
              <li><Link to="/categorias">Categorias por marca</Link></li>
              {mainLinks.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="hover:text-white">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Ajuda">
            <h3 className="font-bold">Precisa de ajuda?</h3>
            <ul className="mt-4 flex flex-col gap-3 text-sm text-white/80">
              {helpLinks.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="hover:text-white">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div id="sobre" className="col-span-2 md:col-span-1">
            <h3 className="font-bold">Nossa missão</h3>
            <p className="mt-4 text-sm leading-relaxed text-white/80">
              Personalização é feita para quem vive a paixão por carros. Na <strong className="text-white">IcedCar</strong>,
              criamos coolers que unem qualidade, estilo e aquela dose de diversão que faz cada encontro virar uma boa
              lembrança.
            </p>
          </div>
        </div>

        <nav aria-label="Cooler por modelo" className="mt-10">
          <h3 className="font-bold">Cooler personalizado por modelo</h3>
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-white/80">
            {CAR_PAGES.map((c) => (
              <li key={c.slug}>
                <a href={`/cooler-personalizado/${c.slug}`} className="hover:text-white">
                  {c.brand === c.name ? c.name : `${c.brand} ${c.name}`}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <FooterSeals />

        <div className="mt-8 border-t border-white/15 pt-6 text-xs text-white/60">
          <address className="not-italic leading-relaxed">
            <p className="font-semibold text-white/80">{STORE_INFO.legalName}</p>
            <p className="mt-1">
              CNPJ {STORE_INFO.cnpj} ({STORE_INFO.cnpjDigits}) · Inscrição Estadual {STORE_INFO.stateRegistrationUf}{' '}
              {STORE_INFO.stateRegistration}
            </p>
            <p className="mt-1">{STORE_ADDRESS_LINE}</p>
            <p className="mt-1">
              <a href={`mailto:${STORE_INFO.email}`} className="underline-offset-4 hover:text-white hover:underline">
                {STORE_INFO.email}
              </a>
            </p>
            <p className="mt-2">
              Nome fantasia: {STORE_INFO.tradeName} · Porte: {STORE_INFO.size} · Natureza jurídica:{' '}
              {STORE_INFO.legalNature}
            </p>
            <p className="mt-1">
              Capital social: {STORE_INFO.capital} · Tipo: {STORE_INFO.entityType} · Abertura: {STORE_INFO.openedAt} ·
              Situação cadastral: {STORE_INFO.status} ({STORE_INFO.statusSince})
            </p>
          </address>
          <p className="mt-4">© 2026, IcedCar. Todos os direitos reservados.</p>
          <nav aria-label="Políticas" className="mt-3">
            <Button variant="link" className="mb-2 px-0 text-inherit" onClick={openAdSettings}>Configurações de cookies</Button>
            <ul className="flex flex-wrap gap-x-4 gap-y-2">
              {legalLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="underline-offset-4 hover:text-white hover:underline">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  )
}
