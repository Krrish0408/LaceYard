import { describe, it, expect, vi } from 'vitest'
import { existsSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import App from '../App.jsx'
import { CartContext } from '../context/CartContext.js'
import products from '../data/products.js'
import coupons from '../data/coupons.js'
import { cartReducer, initialCartState } from '../context/cartReducer.js'
import { calculateBagTotals } from './pricing.js'
import { findBestCoupon } from './coupons.js'
import { createOrderSnapshot } from './orders.js'
import { demoAddress } from './paymentValidation.js'
import { createOrderStore, completeOrder } from './orderStorage.js'
import { restoreCartState } from '../context/cartStorage.js'

const now = Date.parse('2026-12-17T12:00:00Z')
describe('final shopping flow regression', () => {
  it('preserves totals through bag restore, coupon application and order completion', () => {
    let state = cartReducer(initialCartState, { type: 'ADD', productId: 'court-low', size: 5, now })
    state = cartReducer(state, { type: 'INCREASE', productId: 'court-low', size: 5, now })
    const best = findBestCoupon(calculateBagTotals(state.items).subtotal, now)
    state = cartReducer(state, { type: 'APPLY_COUPON', code: best.code, now })
    state = restoreCartState(JSON.stringify(state), now)
    const totals = calculateBagTotals(state.items, undefined, state.appliedCouponCode, now)
    const snapshot = createOrderSnapshot({ items: state.items, couponCode: state.appliedCouponCode, address: demoAddress, payment: { method: 'upi', upiMode: 'PhonePe' } }, now)
    expect(snapshot.pricing).toEqual(totals)
    expect(snapshot.finalPayable).toBe(2698)
    expect(snapshot.appliedCoupon).toBe('STYLE15')
    state = cartReducer(state, { type: 'DECREASE', productId: 'court-low', size: 5, now })
    expect(snapshot.items[0].quantity).toBe(2)
    expect(snapshot.finalPayable).toBe(2698)
    const navigate = vi.fn()
    const store = createOrderStore(() => { throw new Error('Storage unavailable') })
    completeOrder((action) => { state = cartReducer(state, { ...action, now }) }, navigate, store)
    expect(state.items).toEqual([])
    expect(state.appliedCouponCode).toBeNull()
    expect(navigate).toHaveBeenCalledWith('/#catalogue', { replace: true, state: null })
  })
  it('has every referenced product image, banner and favicon locally', () => {
    for (const path of [...products.map((product) => product.image), '/images/banners/street-is-yours.jpg', '/favicon.svg']) expect(existsSync(`public${path}`), path).toBe(true)
  })
  it.each(['/', '/bag', '/coupons', '/checkout', '/order-success'])('retains the exact footer and accessible main landmark on %s', (route) => {
    const html = renderToStaticMarkup(<MemoryRouter initialEntries={[route]}><CartContext.Provider value={{ ...initialCartState, itemCount: 0, dispatch: () => {} }}><App /></CartContext.Provider></MemoryRouter>)
    expect(html).toContain('Made with ❤️ by Krrish Jain')
    expect(html).toContain('id="main-content"')
    expect(html).toContain('Skip to content')
    expect(html).toContain('Shopping bag, 0 items')
  })
  it('keeps bag and snapshot totals identical for every product and coupon', () => {
    for (const product of products) for (const couponCode of [null, ...coupons.map((coupon) => coupon.code)]) {
      const items = [{ productId: product.id, size: product.sizes[0], quantity: 1 }]
      let state = { ...initialCartState, items }
      if (couponCode) state = cartReducer(state, { type: 'APPLY_COUPON', code: couponCode, now })
      const input = { items, couponCode: state.appliedCouponCode, address: demoAddress, payment: { method: 'bank', bank: 'SBI' } }
      expect(createOrderSnapshot(input, now).pricing).toEqual(calculateBagTotals(items, undefined, state.appliedCouponCode, now))
    }
  })
})
