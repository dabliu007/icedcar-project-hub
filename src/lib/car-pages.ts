export type CarPage = {
  slug: string
  name: string
  brand: string
  kind: 'caminhonete' | 'carro'
  intro: string
}

/** Modelos com página própria de cooler personalizado (SEO). */
export const CAR_PAGES: CarPage[] = [
  { slug: 'hilux', name: 'Hilux', brand: 'Toyota', kind: 'caminhonete', intro: 'A Hilux é parceira de estrada, fazenda e viagem. Agora ela pode estampar o cooler que vai junto em cada parada.' },
  { slug: 'ram', name: 'RAM', brand: 'RAM', kind: 'caminhonete', intro: 'Quem tem RAM gosta de presença. Coloque a sua picape e o seu nome no cooler e chame atenção em qualquer encontro.' },
  { slug: 's10', name: 'S10', brand: 'Chevrolet', kind: 'caminhonete', intro: 'Da cidade à estrada de terra, a S10 está sempre pronta. O cooler com a sua S10 também.' },
  { slug: 'amarok', name: 'Amarok', brand: 'Volkswagen', kind: 'caminhonete', intro: 'A Amarok tem estilo próprio. Leve esse estilo para a resenha com um cooler feito com a sua caminhonete.' },
  { slug: 'ranger', name: 'Ranger', brand: 'Ford', kind: 'caminhonete', intro: 'Ranger na garagem, cooler personalizado na caçamba. Combinação perfeita para o fim de semana.' },
  { slug: 'toro', name: 'Toro', brand: 'Fiat', kind: 'caminhonete', intro: 'A Toro conquistou o Brasil. Mostre a sua em um cooler exclusivo, com o seu nome na placa.' },
  { slug: 'strada', name: 'Strada', brand: 'Fiat', kind: 'caminhonete', intro: 'A Strada é a picape mais vista nas ruas. Faça a sua ser única com um cooler personalizado.' },
  { slug: 'saveiro', name: 'Saveiro', brand: 'Volkswagen', kind: 'caminhonete', intro: 'Saveiro rebaixada ou original, ela merece um cooler à altura, com o seu nome na placa.' },
  { slug: 'civic', name: 'Civic', brand: 'Honda', kind: 'carro', intro: 'Civic é paixão de geração em geração. Eternize o seu em um cooler para levar aos encontros.' },
  { slug: 'golf', name: 'Golf', brand: 'Volkswagen', kind: 'carro', intro: 'Golf é clássico entre os apaixonados por carros. Tenha o seu estampado em um cooler exclusivo.' },
  { slug: 'corolla', name: 'Corolla', brand: 'Toyota', kind: 'carro', intro: 'O Corolla é sinônimo de confiança. Agora ele também pode virar o seu cooler personalizado.' },
  { slug: 'gol', name: 'Gol', brand: 'Volkswagen', kind: 'carro', intro: 'O Gol fez parte da história de muita gente. Coloque o seu no cooler e leve essa história para a resenha.' },
]

export const getCarPage = (slug: string) => CAR_PAGES.find((c) => c.slug === slug)
