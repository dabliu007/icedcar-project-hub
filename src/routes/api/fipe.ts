import { createFileRoute } from '@tanstack/react-router'

const BASE = 'https://parallelum.com.br/fipe/api/v1/carros/marcas'
const CODE = /^\d{1,6}$/

type FipeItem = { codigo: string | number; nome: string }

async function fipe<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`FIPE ${res.status}`)
  return res.json() as Promise<T>
}

// FIPE brand name -> display name. Only the most popular brands in Brazil.
const POPULAR_BRANDS: Record<string, string> = {
  'Audi': 'Audi',
  'BMW': 'BMW',
  'BYD': 'BYD',
  'Caoa Chery': 'Caoa Chery',
  'GM - Chevrolet': 'Chevrolet',
  'Citroën': 'Citroën',
  'Fiat': 'Fiat',
  'Ford': 'Ford',
  'GWM': 'GWM',
  'Honda': 'Honda',
  'Hyundai': 'Hyundai',
  'Jeep': 'Jeep',
  'Kia Motors': 'Kia',
  'Land Rover': 'Land Rover',
  'Mercedes-Benz': 'Mercedes-Benz',
  'Mitsubishi': 'Mitsubishi',
  'Nissan': 'Nissan',
  'Peugeot': 'Peugeot',
  'Porsche': 'Porsche',
  'RAM': 'RAM',
  'Renault': 'Renault',
  'Toyota': 'Toyota',
  'VW - VolksWagen': 'Volkswagen',
  'Volvo': 'Volvo',
}

async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const brand = searchParams.get('brand')
  const model = searchParams.get('model')

  if ((brand && !CODE.test(brand)) || (model && !CODE.test(model))) {
    return Response.json({ error: 'Parâmetros inválidos' }, { status: 400 })
  }

  try {
    let data: { code: string; name: string }[]

    if (brand && model) {
      const years = await fipe<FipeItem[]>(`/${brand}/modelos/${model}/anos`)
      const currentYear = new Date().getFullYear()
      const unique = new Set(
        years.map((y) => {
          const year = Number(String(y.codigo).split('-')[0])
          return year === 32000 ? currentYear : year
        }),
      )
      data = [...unique]
        .filter((y) => y >= 1950 && y <= currentYear + 1)
        .sort((a, b) => b - a)
        .map((y) => ({ code: String(y), name: String(y) }))
    } else if (brand) {
      const res = await fipe<{ modelos: FipeItem[] }>(`/${brand}/modelos`)
      data = res.modelos.map((m) => ({ code: String(m.codigo), name: m.nome }))
    } else {
      const brands = await fipe<FipeItem[]>('')
      data = brands
        .filter((b) => b.nome in POPULAR_BRANDS)
        .map((b) => ({ code: String(b.codigo), name: POPULAR_BRANDS[b.nome] }))
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    }

    return Response.json(data, {
      headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' },
    })
  } catch {
    return Response.json({ error: 'Não foi possível carregar os dados' }, { status: 502 })
  }
}

export const Route = createFileRoute('/api/fipe')({
  server: { handlers: { GET: ({ request }) => GET(request) } },
})
