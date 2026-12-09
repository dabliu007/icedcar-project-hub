/**
 * Mídias das seções de vitrine da home (geradas no Higgsfield a partir das fotos reais do produto).
 * Ficam em /public/media/showcase. Enquanto um arquivo não existir, a seção usa a foto real equivalente.
 */
export const SHOWCASE = {
  /** Estúdio escuro, horizontal (computador). */
  studioWide: { src: '/media/showcase/studio-wide.webp', fallback: '/media/icedcar-main.webp', alt: 'Cooler IcedCar em formato de picape RAM aberto, cheio de bebidas no gelo, em estúdio escuro com névoa gelada' },
  /** Estúdio escuro, vertical (celular). */
  studioTall: { src: '/media/showcase/studio-tall.webp', fallback: '/media/icedcar-main.webp', alt: 'Cooler IcedCar RAM com a tampa aberta e névoa gelada saindo, em estúdio escuro' },
  /** Frente e traseira lado a lado. */
  frontRear: { src: '/media/showcase/front-rear.webp', fallback: '/media/icedcar-personalizacao.webp', alt: 'Dois coolers IcedCar Hilux brancos, um na versão traseira e outro na frontal, com o nome na placa' },
  churrasco: { src: '/media/showcase/churrasco.webp', fallback: '/media/4e4785a5-d1e9-4474-88cc-da2e5ef7a655.webp', alt: 'IcedCar RAM na mesa do churrasco com amigos ao fundo' },
  praia: { src: '/media/showcase/praia.webp', fallback: '/media/99f14358-90d0-4699-b697-419cdfd5d67b.webp', alt: 'IcedCar Hilux na areia da praia ao pôr do sol, ao lado da caminhonete' },
  gelo: { src: '/media/showcase/gelo.webp', fallback: '/media/icedcar-capacidade.webp', alt: 'Latas e garrafas mergulhadas no gelo dentro do IcedCar' },
  /** Vídeo curto em loop do estúdio (sem som). */
  heroVideo: { src: '/media/showcase/studio-loop.mp4', poster: '/media/showcase/studio-wide.webp' },
} as const

/** Os arquivos da vitrine já estão no projeto? Troque para true quando /public/media/showcase for preenchida. */
export const SHOWCASE_READY = false
export const SHOWCASE_VIDEO_READY = false

export function showcaseSrc(item: { src: string; fallback: string }) {
  return SHOWCASE_READY ? item.src : item.fallback
}
