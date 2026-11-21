export const MASTERFY_PIX_LIMIT_CENTS = 25000
export const MASTERFY_MAX_PIX_PARTS = 3

/** Integer-cent division: no surcharge, rounding loss, or part above the provider limit. */
export function masterfySplitAmounts(totalCents: number): number[] | null {
  if (!Number.isSafeInteger(totalCents) || totalCents <= 0) throw new Error('Total Pix inválido')
  const count = Math.ceil(totalCents / MASTERFY_PIX_LIMIT_CENTS)
  if (count > MASTERFY_MAX_PIX_PARTS) return null
  const base = Math.floor(totalCents / count)
  const remainder = totalCents % count
  return Array.from({ length: count }, (_, i) => base + (i < remainder ? 1 : 0))
}

export type PixPart = { transactionId: string; amount: number; pixCode: string; paid: boolean }

export function allPixPartsPaid(parts: { amountCents: number; paid: boolean }[], totalCents: number, expectedCount: number) {
  return parts.length === expectedCount && parts.every(p => p.paid && p.amountCents > 0 && p.amountCents <= MASTERFY_PIX_LIMIT_CENTS)
    && parts.reduce((sum, p) => sum + p.amountCents, 0) === totalCents
}