import { createFileRoute } from '@tanstack/react-router'
import type { SupabaseClient } from '@supabase/supabase-js'
import { editImage, imageSettings } from '@/lib/image-gateway.server'

const COLORS = ['Branco', 'Preto', 'Prata', 'Cinza', 'Vermelho', 'Azul', 'Verde', 'Bege']
const BUCKET = 'cooler-previews'
const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[^\p{L}\p{N} .\-]/gu, '').trim().slice(0, max) : ''

// Guarda gerações em andamento para requisições simultâneas dividirem o mesmo resultado.
// O cache definitivo fica no Lovable Cloud (bucket + tabela), sobrevivendo a reinícios.
const pending = new Map<string, Promise<string | null>>()

function sseResponse(b64: string) {
  const event = `event: image_generation.completed\ndata: ${JSON.stringify({ type: 'image_generation.completed', b64_json: b64 })}\n\n`
  return new Response(event, { headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' } })
}

function extractB64(json: unknown): string | null {
  const data = (json as { data?: { b64_json?: string }[] })?.data
  if (data?.[0]?.b64_json) return data[0].b64_json
  const candidates = (json as { candidates?: { content?: { parts?: { inlineData?: { data?: string } }[] } }[] })?.candidates
  return candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData?.data ?? null
}

async function sha256(input: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

function toBase64(bytes: Uint8Array): string {
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function getAdmin(): Promise<SupabaseClient> {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  return supabaseAdmin
}

async function readStoredImage(client: SupabaseClient, path: string): Promise<string | null> {
  const { data, error } = await client.storage.from(BUCKET).download(path)
  if (error || !data) return null
  return toBase64(new Uint8Array(await data.arrayBuffer()))
}

async function recordLead(
  client: SupabaseClient,
  leadId: string,
  car: string,
  color: string,
  view: string,
  plate: string,
  imagePath: string,
) {
  await client
    .from('cooler_preview_leads')
    .upsert({ lead_id: leadId, car, color, view, plate, image_path: imagePath }, { onConflict: 'lead_id' })
}

const DAILY_GENERATION_CAP = 300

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
        const leadId = clean(body.leadId, 100)
        if (!car || !color) return new Response('Escolha o carro e a cor primeiro.', { status: 400 })
        if (!leadId) return new Response('Identificação do visitante ausente.', { status: 400 })

        const carKey = car.toLowerCase()
        const comboKey = `${carKey}|${color}|${view}|${plate}`

        const client = await getAdmin()

        // 1) O lead já gerou a sua personalização: devolve a imagem salva, sem gastar crédito.
        const { data: leadRow } = await client
          .from('cooler_preview_leads')
          .select('image_path')
          .eq('lead_id', leadId)
          .maybeSingle()
        if (leadRow?.image_path) {
          const stored = await readStoredImage(client, leadRow.image_path)
          if (stored) return sseResponse(stored)
        }

        // 2) Outro lead já gerou essa mesma personalização: reaproveita a imagem salva.
        const { data: cachedRow } = await client
          .from('cooler_preview_leads')
          .select('image_path')
          .eq('car', carKey)
          .eq('color', color)
          .eq('view', view)
          .eq('plate', plate)
          .order('created_at', { ascending: true })
          .limit(1)
          .maybeSingle()
        if (cachedRow?.image_path) {
          const stored = await readStoredImage(client, cachedRow.image_path)
          if (stored) {
            await recordLead(client, leadId, carKey, color, view, plate, cachedRow.image_path)
            return sseResponse(stored)
          }
        }

        // Spend cap: new generations are limited per day across all visitors.
        const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
        const { count: recent } = await client.from('cooler_preview_leads').select('id', { count: 'exact', head: true }).gte('created_at', since)
        if ((recent ?? 0) >= DAILY_GENERATION_CAP) return new Response('Prévias esgotadas por hoje. Tente novamente amanhã.', { status: 429 })

        const generate = async (): Promise<string | null> => {
          const photo = await fetch(new URL('/media/cooler-reference.webp', request.url))
          if (!photo.ok) return null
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
              if (b64) return b64
            } catch {
              // cai no Lovable AI abaixo
            }
          }

          // Sem streaming: lê a resposta inteira para poder guardar no cache e reutilizar.
          const form = new FormData()
          form.append('image', file)
          form.append('prompt', prompt)
          form.append('quality', 'medium')
          form.set('stream', 'false')
          const upstream = await editImage({ ...imageSettings, apiKey }, form)
          if (!upstream.ok) return null
          const b64 = extractB64(await upstream.json().catch(() => null))
          return b64
        }

        const existing = pending.get(comboKey)
        const b64 = existing ? await existing : await ((): Promise<string | null> => {
          const task = generate()
          pending.set(comboKey, task)
          return task
        })()
        pending.delete(comboKey)
        if (!b64) return new Response('Não conseguimos gerar a prévia agora. Tente novamente.', { status: 502 })

        // 3) Salva a imagem no Cloud e registra o lead para nunca gerar de novo.
        const imagePath = `previews/${await sha256(comboKey)}.png`
        const { error: uploadError } = await client.storage
          .from(BUCKET)
          .upload(imagePath, base64ToBytes(b64), { contentType: 'image/png', upsert: true })
        if (uploadError) console.error('[cooler-preview] upload falhou:', uploadError.message)
        else await recordLead(client, leadId, carKey, color, view, plate, imagePath)

        return sseResponse(b64)
      },
    },
  },
})
