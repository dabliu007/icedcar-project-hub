import { createFileRoute } from '@tanstack/react-router'
import { editImage, imageSettings } from '@/lib/image-gateway.server'

const COLORS = ['Branco', 'Preto', 'Prata', 'Cinza', 'Vermelho', 'Azul', 'Verde', 'Bege']
const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[^\p{L}\p{N} .\-]/gu, '').trim().slice(0, max) : ''

export const Route = createFileRoute('/api/cooler-preview')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env['LOVABLE_API_KEY']
        if (!apiKey) return new Response('Prévia indisponível no momento.', { status: 500 })
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>
        const car = clean(body.car, 60)
        const color = COLORS.includes(String(body.color)) ? String(body.color) : ''
        const view = body.view === 'Traseira' ? 'rear' : 'front'
        const plate = clean(body.plate, 7).toUpperCase()
        if (!car || !color) return new Response('Escolha o carro e a cor primeiro.', { status: 400 })

        const photo = await fetch(new URL('/media/icedcar-main.webp', request.url))
        if (!photo.ok) return new Response('Prévia indisponível no momento.', { status: 500 })
        const file = new File([await photo.arrayBuffer()], 'icedcar.webp', { type: 'image/webp' })

        const prompt = [
          'Realistic product photo of this exact IcedCar cooler box: keep the same cooler shape, lid, handle, proportions and materials.',
          `Replace the printed artwork on the front of the cooler with a ${view} view of a ${color.toLowerCase()} ${car}, printed as a high-quality full-color wrap.`,
          plate
            ? `The car's license plate is a Brazilian Mercosul plate (blue top band with "BRASIL") reading exactly "${plate}" in bold black letters, nothing else on the plate.`
            : 'The car has a Brazilian Mercosul license plate.',
          'Clean studio lighting, soft shadow, neutral light background, e-commerce style. No extra text, no watermarks.',
        ].join(' ')

        const form = new FormData()
        form.append('image', file)
        form.append('prompt', prompt)
        form.append('quality', 'medium')
        form.set('stream', String(body.stream !== false))
        const upstream = await editImage({ ...imageSettings, apiKey }, form)
        return new Response(upstream.body, {
          status: upstream.status,
          headers: {
            'Content-Type': upstream.headers.get('Content-Type') ?? 'application/json',
            'Cache-Control': 'no-cache',
          },
        })
      },
    },
  },
})
