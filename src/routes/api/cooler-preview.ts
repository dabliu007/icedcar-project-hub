import { createFileRoute } from '@tanstack/react-router'
import type { SupabaseClient } from '@supabase/supabase-js'
import { editImage, imageSettings } from '@/lib/image-gateway.server'
import { previewBaseColor, previewPrompt, type PreviewReference } from '@/lib/cooler-preview-prompt'
import { findCarPage, pickSidePhoto } from '@/lib/model-photo'
import { productLabel } from '@/lib/product-content'
import type { CarPage } from '@/lib/car-pages'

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

// Previews exist only for catalog models × front/rear × white/black, without the plate name,
// so the whole set is bounded (models × 4) and each image is generated once, then reused by everyone.
// Bump when the way previews are made changes, so old cached images are not served for new requests.
const CACHE_VERSION = 'v3'
// Safety net only: the catalog set is far smaller than this.
const DAILY_GENERATION_CAP = 150

type Reference = { file: File; kind: PreviewReference }

/** Our real photo of the model (preferring the chosen side); falls back to the generic RAM reference. */
async function loadReference(client: SupabaseClient, request: Request, page: CarPage, view: string): Promise<Reference | null> {
  const { data } = await client.from('store_product_content').select('images').eq('slug', page.slug).maybeSingle()
  const picked = pickSidePhoto((data?.images ?? []) as { path: string; alt: string }[], view)
  if (picked) {
    const { data: blob } = await client.storage.from('store-products').download(picked.photo.path)
    if (blob) {
      return {
        file: new File([await blob.arrayBuffer()], 'cooler.webp', { type: blob.type || 'image/webp' }),
        kind: picked.sideMatch ? 'model-same-side' : 'model-other-side',
      }
    }
  }
  const photo = await fetch(new URL('/media/cooler-reference.webp', request.url))
  if (!photo.ok) return null
  return { file: new File([await photo.arrayBuffer()], 'icedcar.webp', { type: 'image/webp' }), kind: 'generic' }
}

const failure = (message: string, status: number) => new Response(message, { status })

export const Route = createFileRoute('/api/cooler-preview')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env['LOVABLE_API_KEY']
        if (!apiKey) return failure('Prévia indisponível no momento.', 500)
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>
        const page = findCarPage(clean(body.brand, 30), clean(body.model, 40))
        if (!page) return failure('Prévia disponível só para os modelos do catálogo.', 400)
        const viewLabel = body.view === 'Traseira' ? 'Traseira' : 'Frontal'
        const view = viewLabel === 'Traseira' ? 'rear' : 'front'
        const color = previewBaseColor(clean(body.color, 30))
        const car = productLabel(page)

        const carKey = `${CACHE_VERSION}:${page.slug}`
        const comboKey = `${carKey}|${color}|${view}`
        const client = await getAdmin()

        // 1) Já gerada: devolve a imagem salva, sem gastar crédito.
        const { data: cachedRow } = await client
          .from('cooler_preview_leads')
          .select('image_path')
          .eq('car', carKey)
          .eq('color', color)
          .eq('view', view)
          .order('created_at', { ascending: true })
          .limit(1)
          .maybeSingle()
        if (cachedRow?.image_path) {
          const stored = await readStoredImage(client, cachedRow.image_path)
          if (stored) return sseResponse(stored)
        }

        // 2) Trava de segurança para a loja toda, a cada 24h.
        const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
        const { count: recent } = await client.from('cooler_preview_leads').select('id', { count: 'exact', head: true }).gte('created_at', since)
        if ((recent ?? 0) >= DAILY_GENERATION_CAP) return failure('Prévia indisponível agora. Tente novamente mais tarde.', 429)

        const generate = async (): Promise<string | null> => {
          const reference = await loadReference(client, request, page, viewLabel)
          if (!reference) return null
          const form = new FormData()
          form.append('image', reference.file)
          form.append('prompt', previewPrompt({ car, color, view, plate: '', reference: reference.kind }))
          form.append('quality', 'medium')
          form.set('stream', 'false')
          const upstream = await editImage({ ...imageSettings, apiKey }, form)
          if (!upstream.ok) {
            console.error('[cooler-preview] geração falhou:', upstream.status)
            return null
          }
          return extractB64(await upstream.json().catch(() => null))
        }

        let task = pending.get(comboKey)
        if (!task) {
          task = generate()
          pending.set(comboKey, task)
        }
        const b64 = await task.finally(() => pending.delete(comboKey))
        if (!b64) return failure('Não conseguimos gerar a prévia agora. Tente novamente.', 502)

        // 3) Salva no Cloud para nunca gerar de novo.
        const imagePath = `previews/${await sha256(comboKey)}.png`
        const { error: uploadError } = await client.storage
          .from(BUCKET)
          .upload(imagePath, base64ToBytes(b64), { contentType: 'image/png', upsert: true })
        if (uploadError) console.error('[cooler-preview] upload falhou:', uploadError.message)
        else {
          const { error } = await client.from('cooler_preview_leads').insert({
            lead_id: `catalog#${comboKey}#${Date.now()}`,
            car: carKey,
            color,
            view,
            plate: '',
            image_path: imagePath,
          })
          if (error) console.error('[cooler-preview] registro falhou:', error.message)
        }
        return sseResponse(b64)
      },
    },
  },
})
