import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { createOrderSnapshot } from './orders.js'
import { demoAddress, demoCards } from './paymentValidation.js'
import { ORDER_STORAGE_KEY, createOrderStore, sanitizeOrder, completeOrder } from './orderStorage.js'
import { cartReducer } from '../context/cartReducer.js'

const now = new Date('2026-12-17T12:00:00Z')
function order(method = 'upi') {
  return createOrderSnapshot({ items: [{ productId: 'yard-classic', size: 5, quantity: 2 }], address: demoAddress, couponCode: 'STYLE15', payment: method === 'card' ? { method, card: { number: demoCards.Visa, expiry: '12/28', cvv: '123', name: 'Demo Shopper' } } : { method, upiMode: 'manual', upiId: 'demo@upi' } }, now.getTime())
}
function storage() {
  const data = new Map()
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: (key) => data.delete(key) }
}
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(now) })
afterEach(() => vi.useRealTimers())

describe('safe pending orders', () => {
  it('survives refresh through a fresh store instance', () => {
    const session = storage()
    const original = order()
    const saved = createOrderStore(() => session).save(original)
    expect(createOrderStore(() => session).get()).toEqual(saved)
    expect(saved.finalPayable).toBe(1358)
    expect(saved.appliedCoupon).toBe('STYLE15')
  })
  it.each(['not-json', 'null', '{}', '{"version":0,"order":{}}', '{"version":1,"order":{}}'])('ignores malformed or outdated storage %s', (raw) => {
    const session = storage()
    session.setItem(ORDER_STORAGE_KEY, raw)
    expect(createOrderStore(() => session).get()).toBeNull()
    expect(session.getItem(ORDER_STORAGE_KEY)).toBeNull()
  })
  it('rejects missing, inconsistent, expired and unsafe snapshots', () => {
    const snapshot = order()
    for (const value of [null, {}, { ...snapshot, id: 'bad' }, { ...snapshot, createdAt: 'bad' }, { ...snapshot, createdAt: 123 }, { ...snapshot, finalPayable: 1 }, { ...snapshot, paymentStatus: 'paid' }, { ...snapshot, items: [] }, { ...snapshot, items: [{ ...snapshot.items[0], image: 'https://example.com/tracker' }] }, { ...snapshot, pricing: { ...snapshot.pricing, couponDiscount: -1 } }]) expect(sanitizeOrder(value)).toBeNull()
    vi.advanceTimersByTime(8 * 24 * 60 * 60 * 1000)
    expect(sanitizeOrder(snapshot)).toBeNull()
  })
  it('persists only allowlisted fields and never address or payment credentials', () => {
    const session = storage()
    const snapshot = order('card')
    snapshot.payment.cardNumber = demoCards.Visa
    snapshot.payment.cvv = '123'
    snapshot.payment.upiId = 'demo@upi'
    snapshot.extra = 'private'
    snapshot.items[0].secret = 'private'
    createOrderStore(() => session).save(snapshot)
    const raw = session.getItem(ORDER_STORAGE_KEY)
    for (const field of ['address', 'mobile', 'cardNumber', 'cvv', 'upiId', 'extra', 'secret', demoCards.Visa, 'demo@upi']) expect(raw).not.toContain(field)
    expect(JSON.parse(raw).order.payment).toEqual({ method: 'card', network: 'Visa' })
  })
  it('returns independent copies and preserves the first pending order', () => {
    const store = createOrderStore(storage)
    const first = order()
    store.save(first)
    first.items[0].quantity = 99
    const copy = store.get()
    copy.items[0].price = 1
    expect(store.get().items[0]).toMatchObject({ quantity: 2, price: 799 })
    expect(store.save(order('cod')).id).toBe(copy.id)
  })
  it('uses memory if storage is blocked and clears it safely', () => {
    const store = createOrderStore(() => { throw new Error('Blocked') })
    expect(store.get()).toBeNull()
    expect(store.save(order())).toBeTruthy()
    expect(store.isPersisted()).toBe(false)
    expect(store.get()).toBeTruthy()
    store.clear()
    expect(store.get()).toBeNull()
  })
  it('handles quota and removal failures without throwing', () => {
    const session = { getItem: () => null, setItem: () => { throw new Error('Quota') }, removeItem: () => { throw new Error('Blocked') } }
    const store = createOrderStore(() => session)
    store.save(order())
    expect(store.get()).toBeTruthy()
    expect(() => store.clear()).not.toThrow()
    expect(store.get()).toBeNull()
  })
  it('Continue Shopping clears items, coupon and pending state, then replaces the route', () => {
    const session = storage()
    const store = createOrderStore(() => session)
    store.save(order())
    let state = { items: [{ productId: 'yard-classic', size: 5, quantity: 2 }], appliedCouponCode: 'STYLE15', revision: 0 }
    const dispatch = (action) => { state = cartReducer(state, action) }
    const navigate = vi.fn()
    completeOrder(dispatch, navigate, store)
    expect(state.items).toEqual([])
    expect(state.appliedCouponCode).toBeNull()
    expect(state.items.reduce((sum, item) => sum + item.quantity, 0)).toBe(0)
    expect(store.get()).toBeNull()
    expect(createOrderStore(() => session).get()).toBeNull()
    expect(navigate).toHaveBeenCalledWith('/#catalogue', { replace: true, state: null })
    expect(store.save(order())).toBeTruthy()
  })
})
