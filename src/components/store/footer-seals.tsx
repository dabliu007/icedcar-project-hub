import Image from '@/lib/shims/image'
import { BadgeCheck, Lock, ShieldCheck, Truck } from 'lucide-react'
import pagarMeSeal from '@/assets/pagar-me-checkout-seguro.webp.asset.json'

const RECLAME_AQUI_URL = 'https://www.reclameaqui.com.br/'

const securitySeals = [
  { icon: Lock, title: 'Site seguro', detail: 'Certificado SSL 256 bits' },
  { icon: ShieldCheck, title: 'Compra protegida', detail: 'Dados criptografados' },
  { icon: BadgeCheck, title: '7 dias para troca', detail: 'Troca ou reembolso' },
  { icon: Truck, title: 'Entrega rastreada', detail: 'Para todo o Brasil' },
]

const paymentLogos = [
  { src: '/payments/pix.svg', alt: 'Pix' },
  { src: '/payments/visa.svg', alt: 'Visa' },
  { src: '/payments/mastercard.svg', alt: 'Mastercard' },
  { src: '/payments/american-express.svg', alt: 'American Express' },
]

const textBrands = [
  { label: 'elo', className: 'bg-ink text-white' },
  { label: 'Hipercard', className: 'bg-[#b3131b] text-white' },
]

export function FooterSeals() {
  return (
    <section aria-labelledby="seals-title" className="mt-10 border-t border-white/15 pt-8">
      <h2 id="seals-title" className="sr-only">
        Segurança e formas de pagamento
      </h2>

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {securitySeals.map(({ icon: Icon, title, detail }) => (
          <li key={title} className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm leading-tight font-bold">{title}</span>
              <span className="block text-[11px] leading-tight text-white/60">{detail}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-xs font-bold tracking-widest text-white/60 uppercase">Formas de pagamento</h3>
          <ul className="mt-3 grid grid-cols-6 gap-1.5 md:flex md:gap-2">
            {paymentLogos.map((logo) => (
              <li key={logo.alt} className="flex h-9 items-center justify-center rounded-md bg-white md:w-14">
                <Image src={logo.src} alt={logo.alt} width={28} height={28} className="h-6 w-auto" />
              </li>
            ))}
            {textBrands.map((brand) => (
              <li key={brand.label} className="flex h-9 items-center justify-center rounded-md bg-white px-0.5 md:w-14">
                <span className={`rounded px-1 py-0.5 text-[8px] leading-none font-bold ${brand.className}`}>
                  {brand.label}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-white/60">Pix à vista ou cartão em até 3x</p>
        </div>

        <div>
          <h3 className="text-xs font-bold tracking-widest text-white/60 uppercase">Segurança e reputação</h3>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <a
              href={RECLAME_AQUI_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 transition-transform hover:-translate-y-0.5"
            >
              <Image
                src="/seals/reclame-aqui-ra-2025.webp"
                alt="Reclame AQUI: Empresa indicada ao Prêmio RA 2025"
                width={240}
                height={243}
                className="size-16 object-contain"
              />
            </a>
            <div className="flex h-16 shrink-0 items-center rounded-xl bg-white px-3">
              <Image
                src="/seals/ssl-seguro.webp"
                alt="Site 100% seguro com certificado SSL"
                width={480}
                height={160}
                className="h-10 w-auto"
              />
            </div>
            <Image
              src={pagarMeSeal.url}
              alt="Checkout seguro processado pela Pagar.me"
              width={1200}
              height={483}
              className="h-11 w-auto shrink-0"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
