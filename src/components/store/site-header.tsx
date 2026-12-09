'use client'

import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowRight, Menu, PackageSearch, Search, ShoppingBag, Truck, X } from 'lucide-react'
import { BrandLogo } from './brand-logo'
import { useCart } from './cart-context'
import { Button } from '@/components/ui/button'
import { CampaignCountdownText } from './campaign-countdown'

const navLinks = [
  { label: 'Todos os modelos', hash: 'modelos' },
  { label: 'Conheça o IcedCar', hash: 'produto' },
  { label: 'Avaliações', hash: 'avaliacoes' },
  { label: 'Quem somos', hash: 'quem-somos' },
  { label: 'Perguntas frequentes', hash: 'faq' },
]

export function SiteHeader({ compact = false, personalizeSearch = false }: { compact?: boolean; personalizeSearch?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { count, setOpen } = useCart()
  const navigate = useNavigate()

  function search(event: React.FormEvent) {
    event.preventDefault()
    setMenuOpen(false)
    if (personalizeSearch) {
      void navigate({ to: '/personalizar', search: query.trim() ? { carro: query.trim() } : {} })
      return
    }
    void navigate({ to: '/categorias', search: { q: query.trim() }, hash: 'modelos' })
  }

  return (
    <>
      <div className="relative overflow-hidden bg-graphite px-4 py-2 text-[11px] text-white sm:text-xs">
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cta/70 to-transparent" />
        <p className="flex items-center justify-center gap-2 text-center leading-snug">
          <Truck className="size-4 shrink-0 text-cta" aria-hidden="true" />
          <span><strong className="font-bold tracking-wide">FRETE GRÁTIS PARA TODO O BRASIL</strong><span className="hidden sm:inline text-white/70"> · placa com seu nome de brinde</span><span className="text-white/70"><CampaignCountdownText prefix=" · oferta termina em " className="font-bold text-cta" /></span></span>
        </p>
      </div>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-graphite/95 text-white backdrop-blur-md">
        <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2 md:grid-cols-[180px_minmax(0,1fr)_auto] md:gap-10 md:px-8 md:py-5">
          <Button variant="ghost" size="icon" aria-label="Abrir menu" onClick={() => setMenuOpen(true)} className="text-white hover:bg-white/10 hover:text-white md:hidden"><Menu className="size-5" /></Button>
          <Link to="/" search={{ q: '' }} aria-label="IcedCar - Início" className="w-fit justify-self-center md:justify-self-start">
            <BrandLogo white priority imageClassName="w-28 md:w-36" />
          </Link>
          <form onSubmit={search} role="search" className={`${compact ? 'hidden md:flex' : 'flex'} col-span-3 row-start-2 h-11 min-w-0 items-center rounded-full border border-white/15 bg-white/[0.06] text-white transition-colors focus-within:border-cta focus-within:bg-white/10 md:col-span-1 md:col-start-2 md:row-start-1`}>
            <Search className="ml-4 size-4 shrink-0 text-white/50" aria-hidden="true" />
            <input aria-label="Buscar modelo de carro" placeholder="Qual é o seu carro? Busque marca ou modelo" value={query} onChange={(event) => setQuery(event.target.value)} className="h-full w-full min-w-0 bg-transparent px-3 text-sm outline-none placeholder:text-white/45" />
            <Button type="submit" variant="ghost" size="icon" aria-label="Buscar modelos" className="mr-1 rounded-full text-white hover:bg-cta hover:text-white"><ArrowRight /></Button>
          </form>
          <div className="flex items-center gap-5 md:col-start-3 md:row-start-1">
            <Link to="/rastreio" className="hidden items-center gap-2 text-xs font-medium lg:flex"><PackageSearch className="size-5 text-white/60" /><span className="text-white/70">Meu pedido<br /><strong className="text-white">Rastrear entrega</strong></span></Link>
            <Button variant="ghost" onClick={() => setOpen(true)} aria-label={`Abrir carrinho (${count} itens)`} className="relative h-10 px-2 text-white hover:bg-white/10 hover:text-white"><ShoppingBag className="size-5" /><span className="hidden md:inline">Carrinho</span><span className="flex size-5 items-center justify-center rounded-full bg-cta text-[10px] font-bold text-primary-foreground">{count}</span></Button>
          </div>
        </div>
        <nav aria-label="Navegação da loja" className="hidden border-t border-white/10 md:block">
          <div className="mx-auto flex h-11 max-w-7xl items-center gap-7 px-8 text-xs font-semibold text-white/75">
            <Link to="/categorias" className="flex h-full items-center gap-2 text-white"><Menu className="size-4 text-cta" />Categorias</Link>
            {navLinks.map((link) => <Link key={link.hash} to="/" search={{ q: '' }} hash={link.hash} className="flex h-full items-center gap-2 transition-colors hover:text-white">{link.hash === 'modelos' && <Menu className="size-4 text-cta" />}{link.label}</Link>)}
            <Link to="/personalizar" className="ic-cta ml-auto flex h-8 items-center gap-2 rounded-full px-4 text-[11px] font-bold uppercase tracking-wide">Personalizar o meu<ArrowRight className="size-3.5" /></Link>
          </div>
        </nav>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Menu" onKeyDown={(event) => { if (event.key === 'Escape') setMenuOpen(false) }}>
          <Button variant="ghost" aria-label="Fechar menu" className="absolute inset-0 h-full w-full rounded-none bg-store-overlay hover:bg-store-overlay" onClick={() => setMenuOpen(false)} />
          <nav className="relative flex h-full w-80 max-w-[85%] flex-col bg-background p-6 animate-in slide-in-from-left motion-reduce:animate-none">
            <div className="mb-8 flex items-center justify-between">
              <BrandLogo imageClassName="w-28" />
              <Button autoFocus variant="ghost" size="icon" aria-label="Fechar menu" onClick={() => setMenuOpen(false)}><X /></Button>
            </div>
            <ul className="flex flex-col gap-1">
              <li><Link to="/categorias" onClick={() => setMenuOpen(false)} className="block rounded-md px-3 py-3 text-sm font-bold text-brand">Categorias por marca</Link></li>
              {navLinks.map((link) => (
                <li key={link.hash}><Link to="/" search={{ q: '' }} hash={link.hash} onClick={() => setMenuOpen(false)} className="block rounded-md px-3 py-3 text-sm font-semibold hover:bg-muted">{link.label}</Link></li>
              ))}
            </ul>
            <Link to="/rastreio" onClick={() => setMenuOpen(false)} className="mt-3 flex items-center gap-2 px-3 py-3 text-sm"><PackageSearch className="size-4" />Rastrear pedido</Link>
            <Link to="/personalizar" onClick={() => setMenuOpen(false)} className="ic-cta mt-auto flex h-12 items-center justify-center gap-2 rounded-xl font-bold">Personalizar o meu<ArrowRight className="size-4" /></Link>
          </nav>
        </div>
      )}
    </>
  )
}
