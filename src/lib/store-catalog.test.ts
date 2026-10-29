import { describe, expect, it } from 'vitest'
import { filterStoreCatalog } from './store-catalog'

describe('Store model search', () => {
  it('finds a specific vehicle by brand and model', () => {
    expect(filterStoreCatalog(' TOYOTA hilux ', 'todos').map((car) => car.slug)).toEqual(['hilux', 'hilux-sw4'])
  })
  it('combines search with vehicle category', () => {
    expect(filterStoreCatalog('Toyota', 'carro').map((car) => car.slug)).toEqual(['corolla'])
    expect(filterStoreCatalog('Toyota', 'caminhonete').map((car) => car.slug)).toEqual(['hilux', 'hilux-sw4'])
  })
  it('does not substitute unrelated models for an unavailable search', () => {
    expect(filterStoreCatalog('modelo inexistente', 'todos')).toEqual([])
  })
  it('shows only models from the chosen brand', () => {
    expect(filterStoreCatalog('', 'todos', 'Volkswagen').map((car) => car.slug)).toEqual(['amarok', 'saveiro', 'golf-mk7'])
  })
  it('combines brand, category and model search', () => {
    expect(filterStoreCatalog('Golf', 'carro', 'Volkswagen').map((car) => car.slug)).toEqual(['golf-mk7'])
    expect(filterStoreCatalog('Hilux', 'todos', 'Ford')).toEqual([])
  })
})