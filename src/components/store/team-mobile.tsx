import teamPhoto from '@/assets/quem-somos-equipe.webp.asset.json'

/** Mobile-only: compact "Nossa Equipe" section with the official team photo. */
export function TeamMobile() {
  return (
    <section id="equipe" className="scroll-mt-16 px-4 py-8 md:hidden" aria-label="Nossa equipe">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-cta">Quem somos</p>
      <h2 className="mt-2 text-2xl font-bold text-ink">Nossa equipe</h2>

      <div className="relative mt-4 aspect-[4/3] w-full overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100">
        <img
          src={teamPhoto.url}
          alt="Equipe IcedCar ao lado de coolers personalizados em formato de carro na oficina"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      </div>

      <p className="mt-4 text-sm leading-relaxed text-neutral-600">
        A IcedCar nasceu em Aparecida de Goiânia (GO) e há mais de 4 anos fabrica cada cooler do próprio
        jeito: moldado, pintado e personalizado aqui mesmo, peça por peça. O atendimento é direto com a
        nossa equipe, do primeiro contato até o código de rastreio.
      </p>
    </section>
  )
}
