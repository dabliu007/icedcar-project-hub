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

        const photo = await fetch(new URL('/media/cooler-reference.webp', request.url))
        if (!photo.ok) return new Response('Prévia indisponível no momento.', { status: 500 })
        const file = new File([await photo.arrayBuffer()], 'icedcar.webp', { type: 'image/webp' })
        const part = view === 'rear' ? 'rear (tailgate, tail lights, rear bumper, exhaust tips)' : 'front (grille, headlights, front bumper, logo)'

        const prompt = [
          'Realistic lifestyle product photo in the same style as this reference: a cooler box that is physically SCULPTED in the 3D shape of a car, open lid on top full of ice and beer bottles, sitting on a wooden table outdoors.',
          `The cooler body must be the real 3D ${part} of a ${color.toLowerCase()} ${car}, with molded relief, real lights, real bumper and wheels — like a miniature of the car. NOT a flat printed picture or sticker on a box.`,
          `Brand badge of the ${car} in relief on the body.`,
          plate
            ? `A LARGE, physical, separate metal Brazilian Mercosul license plate mounted on the bumper (raised, with real thickness and screws, casting shadow), clearly visible and big, blue top band with "BRASIL" and the Brazilian flag, reading exactly "${plate}" in bold black letters, nothing else on the plate.`
            : 'A large physical Brazilian Mercosul license plate mounted on the bumper.',
          'The whole cooler silhouette follows the car body: no rectangular box sides, no cooler handles, no trolley wheels; the car tires stick out at the bottom corners exactly like the reference. Keep the same outdoor wooden table scene with natural sunlight. Do not copy the RAM from the reference; use the requested car. No extra text, no logos, no watermarks.',
        ].join(' ')

        // Primeiro tenta a API Apinex (Nano Banana 2 grátis, sem foto de referência); se falhar, usa o Lovable AI.
        const apinexKey = process.env['APINEX_API_KEY']
        if (apinexKey) {
          try {
            const res = await fetch('https://api.apinex.bond/v1/images/generations', {
              method: 'POST',
              headers: { Authorization: `Bearer ${apinexKey}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({
                model: 'free/nano-banana-2',
                prompt: prompt.replace('in the same style as this reference: ', '').replace(' exactly like the reference', '').replace(' Do not copy the RAM from the reference; use the requested car.', ''),
              }),
            })
            const json = res.ok ? ((await res.json()) as { data?: { b64_json?: string }[] }) : null
            const b64 = json?.data?.[0]?.b64_json
            if (b64) {
              if (body.stream === false) return Response.json({ data: [{ b64_json: b64 }] })
              const event = `event: image_generation.completed\ndata: ${JSON.stringify({ type: 'image_generation.completed', b64_json: b64 })}\n\n`
              return new Response(event, { headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' } })
            }
          } catch {
            // cai no Lovable AI abaixo
          }
        }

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
