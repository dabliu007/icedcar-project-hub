import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import world from 'world-atlas/countries-110m.json'
const topology = world as unknown as Topology<{ countries: GeometryCollection }>
const collection = feature(topology, topology.objects.countries)
const projection = geoNaturalEarth1().fitSize([800, 360], collection)
const path = geoPath(projection)
const countryCodes: Record<string, string> = { BR: '076', US: '840', PT: '620', AR: '032', CL: '152', PY: '600', UY: '858', GB: '826', DE: '276', FR: '250', ES: '724', CA: '124' }
export function WorldMap({ countries }: { countries: string[] }) {
  const active = new Set(countries.map(c => countryCodes[c]).filter(Boolean))
  return <div className="admin-map relative mt-5 overflow-hidden rounded-md border"><svg viewBox="0 0 800 360" className="h-auto w-full" role="img" aria-label="Mapa de países dos visitantes"><defs><pattern id="map-dots" patternUnits="userSpaceOnUse" width="4" height="4"><circle cx="2" cy="2" r="0.65" fill="currentColor" /></pattern></defs><g className="text-muted-foreground/35">{collection.features.map(f => <path key={f.id} d={path(f) ?? ''} fill={active.has(String(f.id).padStart(3, '0')) ? 'var(--primary)' : 'url(#map-dots)'} className={active.has(String(f.id).padStart(3, '0')) ? 'opacity-60' : ''} />)}</g></svg>{!countries.length && <p className="absolute bottom-3 left-3 text-[10px] text-muted-foreground">Localização disponível quando informada pelo acesso</p>}</div>
}