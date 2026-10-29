import { expect, it, vi } from 'vitest'
import { sendPresence } from './presence-client'
it('orders presence events even when the clock repeats or moves backward', async () => {
  const fetchMock = vi.fn().mockResolvedValue({ status: 204 })
  vi.stubGlobal('fetch', fetchMock)
  const clock = vi.spyOn(Date, 'now').mockReturnValue(1000)
  await sendPresence({ page: '/checkout' }, true)
  clock.mockReturnValue(900)
  await sendPresence({ page: '/rastreio' }, false)
  const first = JSON.parse(fetchMock.mock.calls[0][1].body)
  const second = JSON.parse(fetchMock.mock.calls[1][1].body)
  expect(second.eventAt).toBeGreaterThan(first.eventAt)
  expect(second.visible).toBe(false)
  expect(fetchMock.mock.calls[1][1].keepalive).toBe(true)
  clock.mockRestore()
  vi.unstubAllGlobals()
})