type Props = {
  carLabel: string
  view: string
  colorHex: string
  plate: string
}

/** Live, instant mockup of the IcedCar cooler: car in chosen color/view + name plate. */
export function CoolerMockup({ carLabel, view, colorHex, plate }: Props) {
  const text = plate.trim().toUpperCase() || 'SEUNOME'
  const body = colorHex || '#c0c4c8'
  const rear = view === 'Traseira'
  const dark = ['#111111', '#6b7076', '#1e4fa3', '#2e6b3f', '#c62828'].includes(body)
  const glass = dark ? '#cfd8e3' : '#33404f'

  return (
    <figure className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
      <figcaption className="mb-2 flex items-center justify-between text-xs">
        <span className="font-semibold text-ink">Prévia do seu IcedCar</span>
        <span className="flex items-center gap-1 text-neutral-500">
          <span className="size-1.5 animate-pulse rounded-full bg-success" /> ao vivo
        </span>
      </figcaption>
      <svg viewBox="0 0 320 240" className="h-auto w-full" role="img" aria-label={`Prévia: ${carLabel || 'seu carro'}, placa ${text}`}>
        <defs>
          <linearGradient id="lid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2b2f36" />
            <stop offset="1" stopColor="#15181d" />
          </linearGradient>
          <linearGradient id="box" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#e4e6ea" />
          </linearGradient>
        </defs>
        {/* shadow */}
        <ellipse cx="160" cy="226" rx="130" ry="8" fill="#000" opacity="0.12" />
        {/* cooler body */}
        <rect x="30" y="58" width="260" height="164" rx="14" fill="url(#box)" stroke="#cfd3d9" />
        {/* lid + handle */}
        <rect x="22" y="40" width="276" height="30" rx="10" fill="url(#lid)" />
        <rect x="120" y="28" width="80" height="14" rx="7" fill="none" stroke="#15181d" strokeWidth="5" />
        <text x="160" y="60" textAnchor="middle" fontSize="11" fontWeight="800" letterSpacing="3" fill="#fff">ICEDCAR</text>

        {/* car */}
        <g style={{ transition: 'fill .3s' }}>
          <path
            d={rear
              ? 'M70 170 Q72 132 100 124 L122 98 Q160 90 198 98 L220 124 Q248 132 250 170 Z'
              : 'M66 170 Q68 134 96 126 L118 100 Q160 90 202 100 L224 126 Q252 134 254 170 Z'}
            fill={body}
            stroke="#00000030"
            style={{ transition: 'fill .3s' }}
          />
          <path d={rear ? 'M128 102 Q160 96 192 102 L208 122 L112 122 Z' : 'M124 104 Q160 96 196 104 L214 124 L106 124 Z'} fill={glass} opacity="0.85" />
          {rear ? (
            <>
              <rect x="78" y="134" width="34" height="10" rx="3" fill="#d32f2f" />
              <rect x="208" y="134" width="34" height="10" rx="3" fill="#d32f2f" />
            </>
          ) : (
            <>
              <ellipse cx="94" cy="140" rx="16" ry="7" fill="#fff8d6" stroke="#0003" />
              <ellipse cx="226" cy="140" rx="16" ry="7" fill="#fff8d6" stroke="#0003" />
              <rect x="128" y="134" width="64" height="12" rx="4" fill="#1b1e23" />
            </>
          )}
          <rect x="62" y="166" width="196" height="12" rx="5" fill="#1b1e23" />
          <rect x="76" y="176" width="24" height="16" rx="4" fill="#111" />
          <rect x="220" y="176" width="24" height="16" rx="4" fill="#111" />
        </g>

        {/* plate */}
        <g>
          <rect x="114" y="148" width="92" height="30" rx="3" fill="#fff" stroke="#111" strokeWidth="1.5" />
          <rect x="114" y="148" width="92" height="8" rx="2" fill="#1c3f94" />
          <text x="160" y="155" textAnchor="middle" fontSize="5.5" fontWeight="700" letterSpacing="2" fill="#fff">BRASIL</text>
          <text x="160" y="173.5" textAnchor="middle" fontSize="15" fontWeight="900" fontFamily="monospace" letterSpacing="1.5" fill={plate.trim() ? '#111' : '#bbb'}>{text}</text>
        </g>

        <text x="160" y="212" textAnchor="middle" fontSize="10" fill="#6b7076">
          {(carLabel || 'Escolha seu carro') + (view ? ` · ${view}` : '')}
        </text>
      </svg>
      <p className="mt-1 text-center text-[11px] text-neutral-400">Ilustração. A arte final é feita com o seu carro real.</p>
    </figure>
  )
}
