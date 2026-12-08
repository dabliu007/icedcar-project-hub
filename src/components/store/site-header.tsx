'use client'

import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowRight, Gift, Menu, PackageSearch, Search, ShoppingBag, X } from 'lucide-react'
import { ChristmasLogo } from './christmas-decorations'
import { useCart } from './cart-context'
import { Button } from '@/components/ui/button'
import { ChristmasLights } from './christmas-lights'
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
      <div className="christmas-banner flex items-center justify-center gap-2 px-4 py-2.5 text-[11px] text-christmas-snow sm:text-xs">
        <Gift className="size-4 shrink-0 text-christmas-gold" aria-hidden="true" />
        <p className="text-center leading-snug"><strong>LIQUIDA NATAL<span className="hidden sm:inline"> · FRETE GRÁTIS + COPO DE BRINDE</span></strong><span className="text-christmas-snow/85"><CampaignCountdownText prefix=" · termina em " className="font-bold text-christmas-gold" /></span></p>
      </div>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2 md:grid-cols-[180px_minmax(0,1fr)_auto] md:gap-10 md:px-8 md:py-5">
          <Button variant="ghost" size="icon" aria-label="Abrir menu" onClick={() => setMenuOpen(true)} className="md:hidden"><Menu className="size-5" /></Button>
          <Link to="/" search={{ q: '' }} aria-label="IcedCar - Início" className="w-fit justify-self-center md:justify-self-start">
            <ChristmasLogo priority imageClassName="w-28 md:w-40" />
          </Link>
          <form onSubmit={search} role="search" className={`${compact ? 'hidden md:flex' : 'flex'} col-span-3 row-start-2 h-11 min-w-0 items-center rounded-md border border-border bg-store-soft focus-within:border-brand md:col-span-1 md:col-start-2 md:row-start-1`}>
            <Search className="ml-4 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input aria-label="Buscar modelo de carro" placeholder="Qual é o seu carro? Busque marca ou modelo" value={query} onChange={(event) => setQuery(event.target.value)} className="h-full w-full min-w-0 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground" />
            <Button type="submit" variant="ghost" size="icon" aria-label="Buscar modelos" className="mr-1"><ArrowRight /></Button>
          </form>
          <div className="flex items-center gap-5 md:col-start-3 md:row-start-1">
            <Link to="/rastreio" className="hidden items-center gap-2 text-xs font-medium lg:flex"><PackageSearch className="size-5 text-muted-foreground" /><span>Meu pedido<br /><strong>Rastrear entrega</strong></span></Link>
            <Button variant="ghost" onClick={() => setOpen(true)} aria-label={`Abrir carrinho (${count} itens)`} className="relative h-10 px-2"><ShoppingBag className="size-5" /><span className="hidden md:inline">Carrinho</span><span className="flex size-5 items-center justify-center rounded-full bg-cta text-[10px] font-bold text-primary-foreground">{count}</span></Button>
          </div>
        </div>
        <nav aria-label="Navegação da loja" className="hidden border-t border-border md:block">
          <div className="mx-auto flex h-11 max-w-7xl items-center gap-7 px-8 text-xs font-semibold">
            <Link to="/categorias" className="flex h-full items-center gap-2 text-brand"><Menu className="size-4" />Categorias</Link>
            {navLinks.map((link) => <Link key={link.hash} to="/" search={{ q: '' }} hash={link.hash} className="flex h-full items-center gap-2 transition-colors hover:text-brand">{link.hash === 'modelos' && <Menu className="size-4 text-brand" />}{link.label}</Link>)}
            <Link to="/personalizar" className="ml-auto flex items-center gap-2 text-brand">Personalizar o meu<ArrowRight className="size-3.5" /></Link>
          </div>
        </nav>
      </header>
      <ChristmasLights />

      {menuOpen && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Menu" onKeyDown={(event) => { if (event.key === 'Escape') setMenuOpen(false) }}>
          <Button variant="ghost" aria-label="Fechar menu" className="absolute inset-0 h-full w-full rounded-none bg-store-overlay hover:bg-store-overlay" onClick={() => setMenuOpen(false)} />
          <nav className="relative flex h-full w-80 max-w-[85%] flex-col bg-background p-6 animate-in slide-in-from-left motion-reduce:animate-none">
            <div className="mb-8 flex items-center justify-between">
              <ChristmasLogo imageClassName="w-28" />
              <Button autoFocus variant="ghost" size="icon" aria-label="Fechar menu" onClick={() => setMenuOpen(false)}><X /></Button>
            </div>
            <ul className="flex flex-col gap-1">
              <li><Link to="/categorias" onClick={() => setMenuOpen(false)} className="block rounded-md px-3 py-3 text-sm font-bold text-brand">Categorias por marca</Link></li>
              {navLinks.map((link) => (
                <li key={link.hash}><Link to="/" search={{ q: '' }} hash={link.hash} onClick={() => setMenuOpen(false)} className="block rounded-md px-3 py-3 text-sm font-semibold hover:bg-muted">{link.label}</Link></li>
              ))}
            </ul>
            <Link to="/rastreio" onClick={() => setMenuOpen(false)} className="mt-3 flex items-center gap-2 px-3 py-3 text-sm"><PackageSearch className="size-4" />Rastrear pedido</Link>
            <Link to="/personalizar" onClick={() => setMenuOpen(false)} className="mt-auto flex h-12 items-center justify-center gap-2 rounded-md bg-cta font-bold text-primary-foreground">Personalizar o meu<ArrowRight className="size-4" /></Link>
          </nav>
        </div>
      )}
    </>
  )
}
