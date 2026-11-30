import { expect, it } from 'vitest'
import { allPixPartsPaid, masterfySplitAmounts } from './pix-split'

it('keeps a R$ 200 Pix in one charge', () => {
  expect(masterfySplitAmounts(20000)).toEqual([20000])
})
it('splits R$ 399 into R$ 200 first and the R$ 199 remainder, without changing the total', () => {
  expect(masterfySplitAmounts(39900)).toEqual([20000, 19900])
})
it('splits totals above R$ 400 into descending parts and preserves every cent', () => {
  expect(masterfySplitAmounts(40001)).toEqual([20000, 20000, 1])
  expect(masterfySplitAmounts(59990)).toEqual([20000, 20000, 19990])
  expect(masterfySplitAmounts(60000)).toEqual([20000, 20000, 20000])
})
it('uses another gateway when more than three Pix would be required', () => {
  expect(masterfySplitAmounts(60001)).toBeNull()
})
it('does not approve after a partial payment, missing part, or incorrect sum', () => {
  expect(allPixPartsPaid([{ amountCents: 20000, paid: true }, { amountCents: 19900, paid: false }], 39900, 2)).toBe(false)
  expect(allPixPartsPaid([{ amountCents: 20000, paid: true }], 39900, 2)).toBe(false)
  expect(allPixPartsPaid([{ amountCents: 20000, paid: true }, { amountCents: 19899, paid: true }], 39900, 2)).toBe(false)
})
it('approves the complete R$ 399 total only after both parts are paid', () => {
  expect(allPixPartsPaid([{ amountCents: 20000, paid: true }, { amountCents: 19900, paid: true }], 39900, 2)).toBe(true)
})
