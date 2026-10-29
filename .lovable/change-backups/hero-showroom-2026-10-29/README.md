# Hero — troca de foto (2026-10-29)

Substituição das fotos do hero pelas imagens oficiais do showroom (9:16 mobile, 16:9 desktop).

## Como reverter

1. `src/components/store/home-hero.tsx`
   - Voltar para: `import hero from '@/assets/icedcar-store-hero.webp'`
   - Voltar o `<picture>` para um único `<img src={hero} alt="Cooler IcedCar RAM aberto, com bebidas e placa com seu nome" fetchPriority="high" className="store-hero-photo absolute inset-0 h-full w-full object-cover" />`
2. `src/styles.css` (blocos `.store-hero-*`)
   - Desktop anterior: `.store-hero-photo { left: auto; right: 0; width: 65%; object-fit: contain; object-position: right center; }`
   - Mobile anterior: `.store-hero-photo { width: 100%; height: 336px; object-fit: cover; object-position: right center; }`

A imagem antiga `icedcar-store-hero.webp` continua no projeto e não é usada em nenhum outro lugar.

Novos ativos: `src/assets/hero-showroom-portrait.webp.asset.json` e `src/assets/hero-showroom-landscape.webp.asset.json` (CDN).
