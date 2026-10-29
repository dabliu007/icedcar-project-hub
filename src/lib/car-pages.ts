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
  { slug: 'hilux-sw4', name: 'Hilux SW4', brand: 'Toyota', kind: 'caminhonete', intro: 'A SW4 leva a família inteira em qualquer terreno. Um cooler com a cara dela combina com cada viagem.' },
  { slug: 'ram-1500', name: '1500', brand: 'RAM', kind: 'caminhonete', intro: 'A RAM 1500 tem presença e conforto de sobra. Leve essa presença para a resenha com um cooler personalizado.' },
  { slug: 'ram-2500', name: '2500', brand: 'RAM', kind: 'caminhonete', intro: 'A RAM 2500 é feita para o trabalho pesado e o fim de semana. Ela também merece um cooler à altura.' },
  { slug: 'ram-3500', name: '3500', brand: 'RAM', kind: 'caminhonete', intro: 'A RAM 3500 não passa despercebida. Um cooler com a sua estampada chama atenção em qualquer encontro.' },
  { slug: 's10', name: 'S10', brand: 'Chevrolet', kind: 'caminhonete', intro: 'Da cidade à estrada de terra, a S10 está sempre pronta. O cooler com a sua S10 também.' },
  { slug: 'ranger', name: 'Ranger', brand: 'Ford', kind: 'caminhonete', intro: 'Ranger na garagem, cooler personalizado na caçamba. Combinação perfeita para o fim de semana.' },
  { slug: 'f250', name: 'F250', brand: 'Ford', kind: 'caminhonete', intro: 'A F250 é um clássico de estrada e trabalho. Eternize a sua com um cooler exclusivo IcedCar.' },
  { slug: 'f1000', name: 'F1000', brand: 'Ford', kind: 'caminhonete', intro: 'A F1000 marcou época e ainda faz charme por onde passa. Um cooler com a cara dela acompanha cada rolê.' },
  { slug: 'f150', name: 'F150', brand: 'Ford', kind: 'caminhonete', intro: 'A F150 é potência e presença em qualquer rolê. Um cooler personalizado com a sua estampada à altura dela.' },
  { slug: 'amarok', name: 'Amarok', brand: 'Volkswagen', kind: 'caminhonete', intro: 'A Amarok tem estilo próprio. Leve esse estilo para a resenha com um cooler feito com a sua caminhonete.' },
  { slug: 'toro', name: 'Toro', brand: 'Fiat', kind: 'caminhonete', intro: 'A Toro conquistou o Brasil. Mostre a sua em um cooler exclusivo, com o seu nome na placa.' },
  { slug: 'saveiro', name: 'Saveiro', brand: 'Volkswagen', kind: 'caminhonete', intro: 'Saveiro rebaixada ou original, ela merece um cooler à altura, com o seu nome na placa.' },
  { slug: 'civic-g10', name: 'Civic G10', brand: 'Honda', kind: 'carro', intro: 'O Civic G10 é paixão de geração em geração. Eternize o seu em um cooler para levar aos encontros.' },
  { slug: 'golf-mk7', name: 'Golf MK7', brand: 'Volkswagen', kind: 'carro', intro: 'O Golf MK7 é clássico entre os apaixonados por carros. Tenha o seu estampado em um cooler exclusivo.' },
  { slug: 'corolla', name: 'Corolla', brand: 'Toyota', kind: 'carro', intro: 'O Corolla é sinônimo de confiança. Agora ele também pode virar o seu cooler personalizado.' },
  { slug: 'bmw-320', name: 'BMW 320', brand: 'BMW', kind: 'carro', intro: 'A BMW 320 tem esportividade em cada detalhe. Um cooler personalizado com a sua impressão do seu rolê.' },
  { slug: 'bmw-x1', name: 'BMW X1', brand: 'BMW', kind: 'carro', intro: 'O X1 une sofisticação e praticidade. Um cooler exclusivo IcedCar combina com esse estilo de vida.' },
  { slug: 'mercedes-c200', name: 'Mercedes C200', brand: 'Mercedes', kind: 'carro', intro: 'A Mercedes C200 é elegância em movimento. Um cooler com a sua estampada é presença garantida.' },
  { slug: 'audi-a3', name: 'Audi A3', brand: 'Audi', kind: 'carro', intro: 'O Audi A3 tem acerto de gene esportivo. Leve essa alma para a resenha com um cooler personalizado.' },
  { slug: 'audi-a4', name: 'Audi A4', brand: 'Audi', kind: 'carro', intro: 'O Audi A4 é equilíbrio entre performance e luxo. Um cooler exclusivo à altura dele.' },
  { slug: 'audi-a5', name: 'Audi A5', brand: 'Audi', kind: 'carro', intro: 'O Audi A5 chama atenção por onde passa. Um cooler personalizado completa o visual.' },
  { slug: 'audi-q3', name: 'Audi Q3', brand: 'Audi', kind: 'carro', intro: 'O Audi Q3 une esportividade e dia a dia. Um cooler com a sua estampada acompanha cada rolê.' },
  { slug: 'audi-q5', name: 'Audi Q5', brand: 'Audi', kind: 'carro', intro: 'O Audi Q5 é presença e sofisticação. Um cooler exclusivo IcedCar tem tudo a ver com ele.' },
]

export const getCarPage = (slug: string) => CAR_PAGES.find((c) => c.slug === slug)
