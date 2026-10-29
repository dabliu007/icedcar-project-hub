# Hero — troca de foto (2026-10-29)

Substituição das fotos do hero pelas imagens oficiais do showroom (9:16 mobile, 16:9 desktop).

## Como reverter

1. `src/components/store/home-hero.tsx`
   - Voltar para: `import hero from '@/assets/icedcar-store-hero.webp'`
   - Voltar o `<picture>` para um único `<img src={hero} alt="Cooler IcedCar RAM aberto, com bebidas e placa com seu nome" fetchPriority="high" className="store-hero-photo absolute inset-0 h-full w-full object-cover" />`
2. `src/styles.css` (blocos `.store-hero-*`)
   - Desktop anterior: `.store-hero-photo { left: auto; right: 0; width: 65%; object-fit: contain; object-position: right center; }`
   - Mobile anterior: `.store-hero-photo { width: 100%; height: 336px; object-fit: cover; object-position: right center; }`

3. Bloco de preço removido do hero: restaurar `<p className="mb-4 hidden items-center gap-2 text-xs font-semibold uppercase md:flex"><span className="h-px w-6 bg-brand" />Seu carro. Seu nome. Seu IcedCar.</p>`, títulos antigos (mobile "Seu carro. Seu nome. / Seu cooler.", desktop "Cooler personalizado / do seu jeito."), subtítulo "Seu carro na arte e seu nome na placa. / 45 litros..." e os blocos de preço (valor riscado + % OFF + preço em destaque), junto com os imports `formatBRL`/`usePricing`.
4. Sombra mobile anterior: `--store-hero-shade-mobile: linear-gradient(0deg, var(--store-dark) 0%, var(--store-dark) 44%, oklch(0.21 0.009 220 / 0.7) 52%, transparent 67%);`

A imagem antiga `icedcar-store-hero.webp` continua no projeto e não é usada em nenhum outro lugar.

Novos ativos: `src/assets/hero-showroom-portrait.webp.asset.json` e `src/assets/hero-showroom-landscape.webp.asset.json` (CDN).
