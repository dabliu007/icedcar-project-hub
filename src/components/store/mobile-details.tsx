import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { faqs } from './faq'
import { steps } from './how-it-works'

const specs = [
  ['Capacidade', '45 litros'],
  ['Armazenamento', 'Até 60 latas'],
  ['Conservação com gelo', 'Até 12 horas'],
  ['Material', 'Estrutura rígida'],
  ['Personalização', 'Seu carro + seu nome na placa'],
  ['Medidas (L × P × A)', '65 × 40 × 38 cm'],
]

const policies = [
  ['Entrega', '/politicas/entrega'],
  ['Troca e reembolso', '/politicas/reembolso'],
  ['Rastrear pedido', '/rastreio'],
]

/** Mobile-only: technical info, process, FAQ and policies collapsed into accordions. */
export function MobileDetails() {
  return (
    <section id="produto" className="scroll-mt-16 px-4 py-6 md:hidden" aria-label="Informações do produto">
      <Accordion type="multiple" defaultValue={["ficha"]} className="border-t border-neutral-200">
        <AccordionItem value="ficha" className="border-neutral-200">
          <AccordionTrigger className="min-h-12 text-base font-semibold text-ink hover:no-underline">Ficha técnica</AccordionTrigger>
          <AccordionContent>
            <dl className="divide-y divide-neutral-100">
              {specs.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2">
                  <dt className="text-neutral-500">{k}</dt>
                  <dd className="text-right font-medium text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="feito" className="border-neutral-200">
          <AccordionTrigger className="min-h-12 text-base font-semibold text-ink hover:no-underline">Como é feito</AccordionTrigger>
          <AccordionContent>
            <ol className="space-y-3">
              {steps.map((s, i) => (
                <li key={s.title}>
                  <p className="font-medium text-ink">{i + 1}. {s.title}</p>
                  <p className="text-neutral-600">{s.text}</p>
                </li>
              ))}
            </ol>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="faq" className="border-neutral-200" id="faq">
          <AccordionTrigger className="min-h-12 text-base font-semibold text-ink hover:no-underline">Perguntas frequentes</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3">
              {faqs.map((f) => (
                <div key={f.q}>
                  <p className="font-medium text-ink">{f.q}</p>
                  <p className="text-neutral-600">{f.a}</p>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="politicas" className="border-neutral-200">
          <AccordionTrigger className="min-h-12 text-base font-semibold text-ink hover:no-underline">Políticas</AccordionTrigger>
          <AccordionContent>
            <ul>
              {policies.map(([l, h]) => (
                <li key={h}>
                  <a href={h} className="flex min-h-11 items-center text-ink underline underline-offset-2">{l}</a>
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  )
}
