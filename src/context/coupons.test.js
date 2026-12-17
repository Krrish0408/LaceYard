import { afterEach, describe, expect, it, vi } from 'vitest'
import { cartReducer, initialCartState } from './cartReducer.js'
import { CART_STORAGE_KEY, loadCartState, restoreCartState, saveCart } from './cartStorage.js'
const now = Date.parse('2027-02-01T12:00:00+05:30')
const item = { productId: 'yard-classic', size: 5, quantity: 2 }
const bag = { ...initialCartState, items: [item] }
const apply = (state, code) => cartReducer(state, { type: 'APPLY_COUPON', code, now })
afterEach(() => vi.unstubAllGlobals())

describe('coupon state', () => {
  it('applies normalized codes, replaces coupons, and removes them', () => {
    const first = apply(bag, ' style15 ')
    expect(first.appliedCouponCode).toBe('STYLE15')
    const second = apply(first, 'WELCOME200')
    expect(second.appliedCouponCode).toBe('WELCOME200')
    expect(cartReducer(second, { type: 'REMOVE_COUPON', now }).appliedCouponCode).toBeNull()
  })
  it('preserves a valid coupon when a different attempt fails or is already applied', () => {
    const state = apply(bag, 'STYLE15')
    for (const code of ['', 'bad', 'PREMIUM20', 'style15']) {
      const result = apply(state, code)
      expect(result.appliedCouponCode).toBe('STYLE15')
      expect(result.items).toBe(state.items)
      expect(result.feedback.success).toBe(false)
    }
    expect(apply(state, '').feedback.message).toContain('Enter a coupon code')
    expect(apply(state, 'STYLE15').feedback.message).toContain('already applied')
  })
  it('removes an ineligible coupon after decreasing quantity and explains why', () => {
    const result = cartReducer(apply(bag, 'WELCOME200'), { type: 'DECREASE', productId: item.productId, size: item.size, now })
    expect(result.appliedCouponCode).toBeNull()
    expect(result.items[0].quantity).toBe(1)
    expect(result.feedback.message).toContain('WELCOME200 was removed: Add ₹200 more to unlock.')
  })
  it('removes coupons on item removal and clear, and rejects empty bags', () => {
    for (const type of ['REMOVE', 'CLEAR']) {
      const result = cartReducer(apply(bag, 'STYLE15'), { type, productId: item.productId, size: item.size, now })
      expect(result.appliedCouponCode).toBeNull()
      expect(result.feedback.message).toContain('removed')
    }
    expect(apply(initialCartState, 'FLASH10').feedback.success).toBe(false)
  })
  it('retains valid coupons when bag changes still satisfy requirements', () => {
    const state = apply(bag, 'STYLE15')
    expect(cartReducer(state, { type: 'INCREASE', productId: item.productId, size: item.size, now }).appliedCouponCode).toBe('STYLE15')
    expect(cartReducer(state, { type: 'CHANGE_SIZE', productId: item.productId, size: item.size, newSize: 6, now }).appliedCouponCode).toBe('STYLE15')
  })
  it('dynamically rejects and automatically removes expired coupons', () => {
    const expired = Date.parse('2027-04-01T00:00:00+05:30')
    expect(cartReducer(bag, { type: 'APPLY_COUPON', code: 'STYLE15', now: expired }).feedback.message).toContain('expired')
    const result = cartReducer(apply(bag, 'STYLE15'), { type: 'REVALIDATE_COUPON', now: expired })
    expect(result.appliedCouponCode).toBeNull()
    expect(result.feedback.message).toContain('expired')
  })
})

describe('coupon persistence', () => {
  it('restores legacy array bags without losing items', () => {
    expect(restoreCartState(JSON.stringify([item]), now)).toMatchObject({ items: [item], appliedCouponCode: null })
  })
  it('saves an object containing only essential items and the coupon code', () => {
    const store = new Map()
    vi.stubGlobal('window', { localStorage: { getItem: (key) => store.get(key), setItem: (key, value) => store.set(key, value) } })
    saveCart([{ ...item, subtotal: 100 }], 'STYLE15')
    expect(JSON.parse(store.get(CART_STORAGE_KEY))).toEqual({ items: [item], appliedCouponCode: 'STYLE15' })
    expect(restoreCartState(store.get(CART_STORAGE_KEY), now).appliedCouponCode).toBe('STYLE15')
    saveCart([item], null)
    expect(restoreCartState(store.get(CART_STORAGE_KEY), now).appliedCouponCode).toBeNull()
  })
  it('drops corrupted, unknown, ineligible and expired saved coupons while retaining items', () => {
    for (const code of [{ code: 'STYLE15' }, 12, '', 'UNKNOWN', 'PREMIUM20']) {
      const result = restoreCartState(JSON.stringify({ items: [item], appliedCouponCode: code }), now)
      expect(result.items).toEqual([item])
      expect(result.appliedCouponCode).toBeNull()
      expect(result.feedback.message).toContain('removed')
    }
    const expired = restoreCartState(JSON.stringify({ items: [item], appliedCouponCode: 'STYLE15' }), Date.parse('2027-04-01T00:00:00+05:30'))
    expect(expired.appliedCouponCode).toBeNull()
    expect(expired.feedback.message).toContain('expired')
  })
  it('validates coupons against sanitized restored stock quantities', () => {
    const result = restoreCartState(JSON.stringify({ items: [{ ...item, quantity: 10000 }], appliedCouponCode: 'PREMIUM20' }), now)
    expect(result.items[0].quantity).toBe(3)
    expect(result.appliedCouponCode).toBeNull()
  })
  it('safely handles malformed storage and blocked access', () => {
    expect(restoreCartState('{bad', now).items).toEqual([])
    expect(restoreCartState(JSON.stringify({ items: null, appliedCouponCode: 'STYLE15' }), now).appliedCouponCode).toBeNull()
    vi.stubGlobal('window', { get localStorage() { throw new Error('blocked') } })
    expect(loadCartState().items).toEqual([])
  })
})
