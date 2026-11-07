import { useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import { Link } from '@tanstack/react-router'
import { ArrowDown, ArrowUp, Check, ExternalLink, ImagePlus, Pencil, Save, Search, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CAR_PAGES } from '@/lib/car-pages'
import { defaultProductTitle, type ProductContent, type ProductPhoto } from '@/lib/product-content'
import { productContentQuery } from '@/lib/product-content.functions'
import { prepareProductUpload, saveProductContent } from '@/lib/admin.functions'
import { optimizeProductImage } from '@/lib/product-image'
import { supabase } from '@/integrations/supabase/client'
import { PricingSettings } from './pricing-settings'

export function ProductManager() {
  const query = useQuery(productContentQuery())
  const queryClient = useQueryClient()
  const save = useServerFn(saveProductContent)
  const prepareUpload = useServerFn(prepareProductUpload)
  const [search, setSearch] = useState('')
  const [brand, setBrand] = useState('')
  const [draft, setDraft] = useState<ProductContent | null>(null)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const cars = CAR_PAGES.filter(car => (!brand || car.brand === brand) && `${car.brand} ${car.name}`.toLowerCase().includes(search.toLowerCase()))
  function edit(slug: string) {
    const car = CAR_PAGES.find(item => item.slug === slug)
    if (!car) return
    setDraft(query.data?.find(item => item.slug === slug) ?? { slug, title: defaultProductTitle(car), summary: 'Seu carro. Seu nome na placa. Seu próximo rolê.', description: car.intro, images: [] })
    setError(''); setNotice('')
  }
  function updatePhotos(images: ProductPhoto[]) { setDraft(current => current ? { ...current, images } : current) }
  async function upload(files: FileList | null) {
    if (!draft || !files?.length) return
    if (draft.images.length + files.length > 8) { setError('Selecione até 8 fotos por produto.'); return }
    setUploading(true); setError('')
    const photos = [...draft.images]
    try {
      for (const file of Array.from(files)) {
        const blob = await optimizeProductImage(file)
        const { path, token } = await prepareUpload({ data: { slug: draft.slug } })
        const { error: uploadError } = await supabase.storage.from('store-products').uploadToSignedUrl(path, token, blob, { contentType: 'image/webp' })
        if (uploadError) throw new Error('Não foi possível enviar a foto. Tente novamente.')
        const { data, error: signedError } = await supabase.storage.from('store-products').createSignedUrl(path, 3600)
        if (signedError) throw new Error('Não foi possível abrir a foto enviada.')
        photos.push({ path, alt: draft.title, url: data.signedUrl })
        updatePhotos([...photos])
      }
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível enviar as fotos.') }
    finally { setUploading(false); if (input.current) input.current.value = '' }
  }
  async function submit() {
    if (!draft) return
    setBusy(true); setError('')
    try {
      await save({ data: draft })
      await queryClient.invalidateQueries({ queryKey: ['product-content'] })
      setDraft(null); setNotice('Produto atualizado na loja.')
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível salvar.') }
    finally { setBusy(false) }
  }
  function move(index: number, delta: number) {
    if (!draft) return
    const photos = [...draft.images]
    const target = index + delta
    if (target < 0 || target >= photos.length) return
    ;[photos[index], photos[target]] = [photos[target], photos[index]]
    updatePhotos(photos)
  }
  return <section>
    <PricingSettings />
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-sm font-bold">Catálogo <span className="ml-2 text-muted-foreground">{CAR_PAGES.length} produtos</span></h2><div className="flex min-w-0 flex-wrap gap-3"><label className="flex h-10 items-center gap-2 rounded-md border bg-card px-3"><Search className="size-4 text-muted-foreground" /><input aria-label="Buscar produtos" placeholder="Marca ou modelo" value={search} onChange={event => setSearch(event.target.value)} className="min-w-0 w-40 bg-transparent text-sm outline-none" /></label><select aria-label="Filtrar produtos por marca" value={brand} onChange={event => setBrand(event.target.value)} className="h-10 rounded-md border bg-card px-3 text-sm"><option value="">Todas as marcas</option>{[...new Set(CAR_PAGES.map(car => car.brand))].map(value => <option key={value}>{value}</option>)}</select></div></div>
    {notice && <p role="status" className="mb-4 flex items-center gap-2 text-sm text-success"><Check className="size-4" />{notice}</p>}
    {query.isPending ? <p role="status">Carregando produtos…</p> : query.isError ? <div role="alert"><p>{query.error.message}</p><Button variant="outline" onClick={() => query.refetch()}>Tentar novamente</Button></div> : <div className="divide-y border-y">
      {cars.map(car => { const content = query.data?.find(item => item.slug === car.slug); return <div key={car.slug} className="flex min-w-0 items-center gap-4 py-4"><img src={content?.images[0]?.url ?? '/media/icedcar-main.webp'} alt="" loading="lazy" className="size-16 shrink-0 rounded-md bg-muted object-cover" /><div className="min-w-0 flex-1"><h3 className="break-words text-sm font-bold">{content?.title || defaultProductTitle(car)}</h3><p className="mt-1 text-xs text-muted-foreground">{car.brand} · {car.kind === 'carro' ? 'Carros' : 'Caminhonetes'} · {content?.images.length ?? 0} fotos próprias</p>{content?.updated_at && <p className="mt-1 text-[10px] text-muted-foreground">Atualizado em {new Date(content.updated_at).toLocaleString('pt-BR')}</p>}</div><Button variant="outline" size="sm" onClick={() => edit(car.slug)} aria-label={`Editar ${defaultProductTitle(car)}`}><Pencil className="size-4" /><span className="hidden sm:inline">Editar</span></Button></div> })}
      {!cars.length && <p className="py-10 text-center text-sm text-muted-foreground">Nenhum produto encontrado.</p>}
    </div>}
    {draft && <div className="fixed inset-0 z-50 bg-foreground/30" onClick={() => { if (!busy && !uploading) setDraft(null) }}><section role="dialog" aria-modal="true" aria-label="Editar produto" className="absolute inset-y-0 right-0 flex w-full max-w-2xl flex-col bg-background shadow-xl" onClick={event => event.stopPropagation()}>
      <header className="flex items-center justify-between border-b px-5 py-4"><div><h2 className="font-bold">Editar produto</h2><Link to="/cooler-personalizado/$modelo" params={{ modelo: draft.slug }} target="_blank" className="mt-1 inline-flex items-center gap-1 text-xs text-primary">Ver na loja<ExternalLink className="size-3" /></Link></div><Button variant="ghost" size="icon" aria-label="Fechar edição" disabled={busy || uploading} onClick={() => setDraft(null)}><X /></Button></header>
      <div className="flex-1 space-y-6 overflow-y-auto p-5">
        <label className="block text-sm font-semibold">Nome do produto<input autoFocus aria-label="Nome do produto" maxLength={120} value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} className="mt-2 h-11 w-full rounded-md border bg-card px-3 font-normal" /></label>
        <label className="block text-sm font-semibold">Descrição curta<textarea aria-label="Descrição curta" maxLength={300} rows={3} value={draft.summary} onChange={event => setDraft({ ...draft, summary: event.target.value })} className="mt-2 w-full rounded-md border bg-card p-3 text-sm font-normal" /></label>
        <label className="block text-sm font-semibold">Descrição do produto<textarea aria-label="Descrição do produto" maxLength={10000} rows={7} value={draft.description} onChange={event => setDraft({ ...draft, description: event.target.value })} className="mt-2 w-full rounded-md border bg-card p-3 text-sm font-normal" /></label>
        <div><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-bold">Fotos <span className="text-muted-foreground">{draft.images.length}/8</span></h3><Button variant="outline" size="sm" disabled={uploading || busy || draft.images.length >= 8} onClick={() => input.current?.click()}><ImagePlus />{uploading ? 'Enviando…' : 'Adicionar fotos'}</Button><input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={event => upload(event.target.files)} /></div>
        <div className="space-y-3">{draft.images.map((photo, index) => <div key={photo.path} className="flex gap-3 border-b pb-3"><img src={photo.url} alt={photo.alt} className="size-20 shrink-0 rounded-md bg-muted object-cover" /><div className="min-w-0 flex-1"><p className="mb-2 text-xs font-bold">{index === 0 ? 'Foto principal' : `Foto ${index + 1}`}</p><input aria-label={`Descrição da foto ${index + 1}`} placeholder="Descrição da foto" maxLength={200} value={photo.alt} onChange={event => updatePhotos(draft.images.map((item, i) => i === index ? { ...item, alt: event.target.value } : item))} className="h-9 w-full rounded-md border bg-card px-2 text-xs" /><div className="mt-2 flex gap-1"><Button variant="ghost" size="icon" disabled={uploading || index === 0} aria-label={`Mover foto ${index + 1} para cima`} onClick={() => move(index, -1)}><ArrowUp className="size-4" /></Button><Button variant="ghost" size="icon" disabled={uploading || index === draft.images.length - 1} aria-label={`Mover foto ${index + 1} para baixo`} onClick={() => move(index, 1)}><ArrowDown className="size-4" /></Button><Button variant="ghost" size="icon" disabled={uploading} aria-label={`Remover foto ${index + 1}`} onClick={() => updatePhotos(draft.images.filter((_, i) => i !== index))}><Trash2 className="size-4 text-destructive" /></Button></div></div></div>)}</div>
        {!draft.images.length && <p className="py-5 text-sm text-muted-foreground">Sem fotos próprias. A loja usa as fotos atuais da linha IcedCar.</p>}</div>
      </div><footer className="border-t bg-background p-5">{error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}<div className="flex justify-end gap-3"><Button variant="outline" disabled={busy || uploading} onClick={() => setDraft(null)}>Cancelar</Button><Button disabled={busy || uploading} onClick={submit}><Save />{busy ? 'Salvando…' : 'Salvar alterações'}</Button></div></footer>
    </section></div>}
  </section>
}