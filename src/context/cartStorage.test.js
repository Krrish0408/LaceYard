import { afterEach, describe, expect, it, vi } from 'vitest'
import { CART_STORAGE_KEY, loadCart, parseStoredCart, saveCart } from './cartStorage.js'
const item = { productId: 'yard-classic', size: 5, quantity: 2 }
afterEach(() => vi.unstubAllGlobals())

describe('bag persistence', () => {
  it.each([null, '', '{broken', 'null', '{}', 'true', '42', '"text"'])('safely handles invalid storage: %s', (raw) => {
    expect(parseStoredCart(raw)).toEqual([])
  })
  it('restores only essential fields and validates entries independently', () => {
    const raw = JSON.stringify([null, false, {}, { ...item, productId: 'unknown' }, { ...item, size: 4 }, { ...item, size: '5' }, { ...item, quantity: -2 }, { ...item, quantity: 1.5 }, { ...item, price: 1, product: {} }])
    expect(parseStoredCart(raw)).toEqual([item])
  })
  it('caps quantities and combines duplicate variants without exceeding stock', () => {
    expect(parseStoredCart(JSON.stringify([item, item, { ...item, size: 6, quantity: 999 }]))).toEqual([{ ...item, quantity: 3 }, { ...item, size: 6, quantity: 5 }])
  })
  it('handles blocked storage without crashing', () => {
    vi.stubGlobal('window', { get localStorage() { throw new Error('blocked') } })
    expect(loadCart()).toEqual([])
    expect(saveCart([item])).toBe(false)
  })
  it('persists and reloads essential variant data with the versioned key', () => {
    const store = new Map()
    vi.stubGlobal('window', { localStorage: { getItem: (key) => store.get(key), setItem: (key, value) => store.set(key, value) } })
    expect(saveCart([{ ...item, price: 1 }])).toBe(true)
    expect(JSON.parse(store.get(CART_STORAGE_KEY))).toEqual([item])
    expect(loadCart()).toEqual([item])
    saveCart([])
    expect(loadCart()).toEqual([])
  })
})
