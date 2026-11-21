import { createMasterfyPix, type MasterfyPixInput } from './masterfy.server'
import { masterfySplitAmounts, type PixPart } from './pix-split'

/** Allocates each product unit and shipping once across the exact part amounts. */
export function buildMasterfySplitInputs(input: MasterfyPixInput): MasterfyPixInput[] {
  const amounts = masterfySplitAmounts(input.amountCents)
  if (!amounts) throw new Error('Total acima do limite de três Pix')
  if (amounts.length === 1) return [input]
  const components = input.items.flatMap(item => Array.from({ length: item.quantity }, () => ({ title: item.title, remaining: item.unitPriceCents, shipping: false })))
  components.push({ title: 'Frete', remaining: input.shippingFeeCents, shipping: true })
  if (components.reduce((sum, c) => sum + c.remaining, 0) !== input.amountCents) throw new Error('Total Masterfy inválido')
  return amounts.map((amountCents, index) => {
    let needed = amountCents
    let shippingFeeCents = 0
    const items: MasterfyPixInput['items'] = []
    for (const component of components) {
      const allocated = Math.min(needed, component.remaining)
      if (allocated <= 0) continue
      component.remaining -= allocated
      needed -= allocated
      if (component.shipping) shippingFeeCents += allocated
      else items.push({ title: `${component.title} (parte ${index + 1}/${amounts.length})`, unitPriceCents: allocated, quantity: 1 })
    }
    if (needed !== 0) throw new Error('Divisão Pix inválida')
    return { ...input, amountCents, shippingFeeCents, items, orderRef: `${input.orderRef}-P${index + 1}` }
  })
}

export class MasterfyPartialCreationError extends Error {}

export async function createMasterfySplitPix(input: MasterfyPixInput, persist: (id: string, status: string, code: string, count: number) => Promise<void>) {
  const inputs = buildMasterfySplitInputs(input)
  const parts: PixPart[] = []
  let parentId = ''
  try {
    for (const [index, partInput] of inputs.entries()) {
      const tx = await createMasterfyPix(partInput)
      const pixCode = tx.data?.copypaste
      if (!pixCode) throw new Error('Código Pix ausente')
      const transactionId = `mfy_${tx.id}`
      // Record the fact that a charge exists before any further operation can fail.
      parts.push({ transactionId, amount: tx.amount / 100, pixCode, paid: false })
      if (!parentId) {
        parentId = transactionId
        // No individual Pix is advertised in recovery as payment for the full order.
        await persist(parentId, 'PENDING', '', inputs.length)
      }
      const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
      const { error } = await supabaseAdmin.from('store_pix_parts').insert({ transaction_id: transactionId, parent_transaction_id: parentId,
        external_ref: partInput.orderRef, part_index: index + 1, part_count: inputs.length, amount_cents: tx.amount, pix_code: pixCode, provider_status: tx.status })
      if (error) throw new Error('Não foi possível salvar a parte do pagamento')
    }
    const first = parts[0]
    if (!first) throw new Error('Pagamento vazio')
    return { transactionId: parentId, orderRef: input.orderRef, amount: input.amountCents / 100, status: 'PENDING', pixCode: first.pixCode, expiresAt: null, parts }
  } catch (error) {
    // Never create a full-value fallback after a partial split has already been issued.
    // A timeout can occur after the provider created a charge but before its response arrived.
    // Treat every split-creation failure as uncertain rather than charging the full total elsewhere.
    throw new MasterfyPartialCreationError(`Não foi possível gerar todas as partes do Pix do pedido ${input.orderRef}. Não pague códigos separados; fale com nosso atendimento antes de tentar novamente.`)
  }
}