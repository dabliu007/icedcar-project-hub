import Link from '@/lib/shims/link'
import { Building2, CheckCircle2, Clock, Mail } from 'lucide-react'
import { STORE_ADDRESS_LINE, STORE_INFO, type Policy } from '@/lib/policies'
import { TikTokPrivacy } from './tiktok-privacy'

export function PolicyContent({ policy }: { policy: Policy }) {
  const sectionId = (i: number) => `secao-${i + 1}`

  return (
    <article className="mx-auto max-w-3xl px-4 pt-8 pb-14">
      <p className="text-xs font-bold tracking-widest text-brand uppercase">Políticas da loja</p>
      <h1 className="mt-2 text-balance text-3xl leading-tight font-bold">{policy.title}</h1>
      <p className="mt-3 text-pretty leading-relaxed text-neutral-600">{policy.description}</p>
      <p className="mt-3 text-xs text-neutral-500">Última atualização: {STORE_INFO.updatedAt}</p>

      <section aria-labelledby="resumo" className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
        <h2 id="resumo" className="text-sm font-bold text-emerald-900">
          Resumo rápido
        </h2>
        <ul className="mt-3 flex flex-col gap-2.5">
          {policy.summary.map((s) => (
            <li key={s} className="flex gap-2.5 text-sm leading-relaxed text-emerald-950">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" />
              {s}
            </li>
          ))}
        </ul>
      </section>

      <nav aria-label="Nesta página" className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5">
        <h2 className="text-xs font-bold tracking-widest text-neutral-500 uppercase">Nesta página</h2>
        <ol className="mt-3 flex flex-col gap-2 text-sm">
          {policy.sections.map((s, i) => (
            <li key={s.heading}>
              <a href={`#${sectionId(i)}`} className="flex gap-2 font-medium text-ink hover:text-brand">
                <span className="w-5 shrink-0 text-neutral-400 tabular-nums">{i + 1}.</span>
                {s.heading}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-8 flex flex-col gap-8">
        {policy.sections.map((s, i) => (
          <section key={s.heading} id={sectionId(i)} className="scroll-mt-20">
            <h2 className="flex items-baseline gap-2 text-lg font-bold">
              <span className="text-brand tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              {s.heading}
            </h2>
            {s.paragraphs?.map((p) => (
              <p key={p} className="mt-3 text-pretty leading-relaxed text-neutral-700">
                {p}
              </p>
            ))}
            {s.items && (
              <ul className="mt-3 flex flex-col gap-2">
                {s.items.map((item) => (
                  <li key={item} className="flex gap-2.5 leading-relaxed text-neutral-700">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {policy.slug === 'privacidade' && <TikTokPrivacy />}

      <aside className="mt-10 rounded-2xl bg-ink p-6 text-white">
        <h2 className="text-lg font-bold">Ficou com alguma dúvida?</h2>
        <p className="mt-2 text-sm leading-relaxed text-white/75">
          Nosso time responde rápido e resolve sem burocracia.
        </p>
        <ul className="mt-4 flex flex-col gap-2.5 text-sm">
          <li className="flex items-center gap-2.5">
            <Mail className="size-4 text-brand" aria-hidden="true" />
            <a href={`mailto:${STORE_INFO.email}`} className="font-semibold underline-offset-4 hover:underline">
              {STORE_INFO.email}
            </a>
          </li>
          <li className="flex items-center gap-2.5 text-white/75">
            <Clock className="size-4 text-brand" aria-hidden="true" />
            {STORE_INFO.hours}
          </li>
          <li className="flex items-start gap-2.5 text-white/75">
            <Building2 className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-white">{STORE_INFO.legalName}</strong> · CNPJ {STORE_INFO.cnpj}
              <br />
              {STORE_ADDRESS_LINE}
            </span>
          </li>
        </ul>
        <Link
          href="/#comprar"
          className="mt-5 flex h-12 items-center justify-center rounded-xl bg-brand font-bold text-white transition-opacity hover:opacity-90"
        >
          Voltar e montar meu IcedCar
        </Link>
      </aside>
    </article>
  )
}
