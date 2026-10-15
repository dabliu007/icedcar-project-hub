import photos from '@/assets/depoimentos-clientes.png.asset.json'

export function CustomerPhotos() {
  return (
    <section className="mx-auto w-full max-w-5xl px-5 py-10 md:py-14">
      <h2 className="text-center text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
        Clientes IcedCar que já receberam
      </h2>
      <p className="mt-2 text-center text-sm text-neutral-500">Fotos enviadas por quem já tem o seu IcedCar.</p>
      <img
        src={photos.url}
        alt="Clientes da IcedCar ao lado dos seus coolers personalizados, com avaliações de 5 estrelas"
        loading="lazy"
        className="mt-6 w-full rounded-2xl border border-neutral-200"
      />
    </section>
  )
}
