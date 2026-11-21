import { expect, it } from 'vitest'
import { allPixPartsPaid, masterfySplitAmounts } from './pix-split'

it('keeps a R$ 250 Pix in one charge', () => {
  expect(masterfySplitAmounts(25000)).toEqual([25000])
})
it('splits R$ 399 into R$ 250 first and the R$ 149 remainder, without changing the total', () => {
  expect(masterfySplitAmounts(39900)).toEqual([25000, 14900])
})
it('splits totals above R$ 500 into descending parts and preserves every cent', () => {
  expect(masterfySplitAmounts(50001)).toEqual([25000, 25000, 1])
  expect(masterfySplitAmounts(59990)).toEqual([25000, 25000, 9990])
  expect(masterfySplitAmounts(75000)).toEqual([25000, 25000, 25000])
})
it('uses another gateway when more than three Pix would be required', () => {
  expect(masterfySplitAmounts(75001)).toBeNull()
})
it('does not approve after a partial payment, missing part, or incorrect sum', () => {
  expect(allPixPartsPaid([{ amountCents: 25000, paid: true }, { amountCents: 14900, paid: false }], 39900, 2)).toBe(false)
  expect(allPixPartsPaid([{ amountCents: 25000, paid: true }], 39900, 2)).toBe(false)
  expect(allPixPartsPaid([{ amountCents: 25000, paid: true }, { amountCents: 14899, paid: true }], 39900, 2)).toBe(false)
})
it('approves the complete R$ 399 total only after both parts are paid', () => {
  expect(allPixPartsPaid([{ amountCents: 25000, paid: true }, { amountCents: 14900, paid: true }], 39900, 2)).toBe(true)
})
