import { useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const MODEL_PRODUCT_IMAGES = [
  { src: '/media/icedcar-personalizacao.webp', alt: 'Cooler IcedCar com arte automotiva e nome na placa' },
  { src: '/media/icedcar-main.webp', alt: 'Cooler IcedCar aberto com bebidas' },
  { src: '/media/icedcar-capacidade.webp', alt: 'Capacidade do cooler: 45 litros e até 60 latas' },
  { src: '/media/icedcar-dimensoes.webp', alt: 'Dimensões do cooler IcedCar' },
]

export function ModelProductGallery({ images: suppliedImages }: { images?: { src: string; alt: string }[] }) {
  const images = suppliedImages?.length ? suppliedImages : MODEL_PRODUCT_IMAGES
  const [active, setActive] = useState(0)
  const [zoom, setZoom] = useState(false)
  const image = images[active] ?? images[0]
  const change = (direction: number) => setActive((current) => (current + direction + images.length) % images.length)

  return (
    <div className="min-w-0 lg:sticky lg:top-40">
      <div className="relative flex aspect-square max-h-[580px] items-center justify-center overflow-hidden rounded-md bg-store-soft">
        <Button variant="ghost" onClick={() => setZoom(true)} aria-label="Ampliar foto do produto" className="h-full w-full rounded-none p-0">
          <img src={image.src} alt={image.alt} className="h-full w-full object-contain" fetchPriority="high" />
        </Button>
        <span className="pointer-events-none absolute bottom-3 left-3 rounded bg-background/90 px-2 py-1 text-xs text-muted-foreground">{active + 1} / {images.length}</span>
        <Button variant="outline" size="icon" className="absolute bottom-3 right-3" onClick={() => setZoom(true)} aria-label="Ampliar imagem"><ZoomIn /></Button>
        <Button variant="outline" size="icon" className="absolute left-3 top-1/2 -translate-y-1/2" onClick={() => change(-1)} aria-label="Foto anterior"><ChevronLeft /></Button>
        <Button variant="outline" size="icon" className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => change(1)} aria-label="Próxima foto"><ChevronRight /></Button>
      </div>
      <div className="mx-auto mt-3 grid max-w-72 grid-cols-4 gap-3">
        {images.map((item, index) => (
          <Button key={item.src} variant="outline" onClick={() => setActive(index)} aria-label={`Ver foto ${index + 1}`} aria-pressed={index === active} className={cn('aspect-square h-auto w-full min-w-0 overflow-hidden p-1', index === active && 'border-cta ring-1 ring-cta')}>
            <img src={item.src} alt="" className="h-full w-full rounded object-cover" loading="lazy" />
          </Button>
        ))}
      </div>
      <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">Fotos ilustrativas da linha IcedCar. A arte será feita com o modelo, a cor e a placa escolhidos.</p>
      {zoom && createPortal(
        <div role="dialog" aria-modal="true" aria-label="Foto ampliada do produto" className="fixed inset-0 z-50 flex items-center justify-center bg-background p-5" onKeyDown={(event) => { if (event.key === 'Escape') setZoom(false) }}>
          <Button autoFocus variant="outline" size="icon" className="absolute right-5 top-5" onClick={() => setZoom(false)} aria-label="Fechar foto ampliada"><X /></Button>
          <img src={image.src} alt={image.alt} className="max-h-[85dvh] max-w-full object-contain" />
          <Button variant="outline" size="icon" className="absolute left-3 top-1/2" onClick={() => change(-1)} aria-label="Foto anterior ampliada"><ChevronLeft /></Button>
          <Button variant="outline" size="icon" className="absolute right-3 top-1/2" onClick={() => change(1)} aria-label="Próxima foto ampliada"><ChevronRight /></Button>
        </div>
      , document.body)}
    </div>
  )
}