/** Fotos e vídeos reais do produto usados nas seções de vitrine da home (em /public/media/showcase). */
const M = '/media/showcase'

export const SHOWCASE = {
  /** Cena principal: RAM preta no showroom (computador) e Hilux branca na área gourmet (celular). */
  showroom: {
    desktop: { src: `${M}/ram-showroom.mp4`, poster: `${M}/ram-showroom.webp` },
    mobile: { src: `${M}/hilux-vertical.mp4`, poster: `${M}/hilux-vertical.webp` },
    alt: 'Cooler IcedCar em formato de traseira de picape, com a tampa aberta, mostrando o acabamento das lanternas e dos emblemas',
  },
  traseira: { src: `${M}/traseira.mp4`, poster: `${M}/traseira.webp`, alt: 'Cooler IcedCar na versão traseira de uma Toyota Hilux preta, com o nome Aldair na placa' },
  frente: { src: `${M}/frente.mp4`, poster: `${M}/frente.webp`, alt: 'Cooler IcedCar na versão frontal de uma Toyota Hilux SW4 branca, com o nome Marina na placa' },
  churrasco: { src: `${M}/churrasco.webp`, alt: 'Cooler IcedCar Hilux branco cheio de cervejas no gelo, na mesa do churrasco à beira da piscina' },
  praia: { src: `${M}/praia.mp4`, poster: `${M}/praia.webp`, alt: 'Cooler IcedCar Hilux branco na praia, com o mar ao fundo' },
  virtus: { src: `${M}/virtus.webp`, alt: 'Cliente ao lado do cooler IcedCar VW Virtus branco com o nome Marcela na placa' },
  mini: { src: `${M}/mini.webp`, alt: 'Cliente com o cooler IcedCar Mini Cooper rosa com o nome Sara na placa' },
} as const
