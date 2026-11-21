export const MASTERFY_PIX_LIMIT_CENTS = 25000
export const MASTERFY_MAX_PIX_PARTS = 3

/** Largest part first: R$ 250 up front, then the remainder in descending parts. No surcharge, rounding loss, or part above the provider limit. */
export function masterfySplitAmounts(totalCents: number): number[] | null {
  if (!Number.isSafeInteger(totalCents) || totalCents <= 0) throw new Error('Total Pix inválido')
  const count = Math.ceil(totalCents / MASTERFY_PIX_LIMIT_CENTS)
  if (count > MASTERFY_MAX_PIX_PARTS) return null
  const parts: number[] = []
  let remaining = totalCents
  while (remaining > 0) {
    const part = Math.min(remaining, MASTERFY_PIX_LIMIT_CENTS)
    parts.push(part)
    remaining -= part
  }
  return parts
}

export type PixPart = { transactionId: string; amount: number; pixCode: string; paid: boolean }

export function allPixPartsPaid(parts: { amountCents: number; paid: boolean }[], totalCents: number, expectedCount: number) {
  return parts.length === expectedCount && parts.every(p => p.paid && p.amountCents > 0 && p.amountCents <= MASTERFY_PIX_LIMIT_CENTS)
    && parts.reduce((sum, p) => sum + p.amountCents, 0) === totalCents
}