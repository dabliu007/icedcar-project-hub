import { expect, it } from 'vitest'
import { allPixPartsPaid, masterfySplitAmounts } from './pix-split'

it('keeps a R$ 250 Pix in one charge', () => {
  expect(masterfySplitAmounts(25000)).toEqual([25000])
})
it('splits R$ 399 into two R$ 199.50 Pix without changing the total', () => {
  expect(masterfySplitAmounts(39900)).toEqual([19950, 19950])
})
it('splits totals above R$ 500 into three Pix and preserves every cent', () => {
  expect(masterfySplitAmounts(50001)).toEqual([16667, 16667, 16667])
  expect(masterfySplitAmounts(59990)).toEqual([19997, 19997, 19996])
  expect(masterfySplitAmounts(75000)).toEqual([25000, 25000, 25000])
})
it('uses another gateway when more than three Pix would be required', () => {
  expect(masterfySplitAmounts(75001)).toBeNull()
})
it('does not approve after a partial payment, missing part, or incorrect sum', () => {
  expect(allPixPartsPaid([{ amountCents: 19950, paid: true }, { amountCents: 19950, paid: false }], 39900, 2)).toBe(false)
  expect(allPixPartsPaid([{ amountCents: 19950, paid: true }], 39900, 2)).toBe(false)
  expect(allPixPartsPaid([{ amountCents: 19950, paid: true }, { amountCents: 19949, paid: true }], 39900, 2)).toBe(false)
})
it('approves the complete R$ 399 total only after both parts are paid', () => {
  expect(allPixPartsPaid([{ amountCents: 19950, paid: true }, { amountCents: 19950, paid: true }], 39900, 2)).toBe(true)
})