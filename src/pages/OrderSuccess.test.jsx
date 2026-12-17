import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { CartContext } from '../context/CartContext.js'
import { createOrderSnapshot } from '../utils/orders.js'
import { demoAddress } from '../utils/paymentValidation.js'
import { pendingOrderStore } from '../utils/orderStorage.js'
import OrderSuccess from './OrderSuccess.jsx'
import Checkout from './Checkout.jsx'
const now = Date.parse('2026-12-17T12:00:00Z')
const dispatch = vi.fn()
function snapshot(method = 'upi') {
  return createOrderSnapshot({ items: [{ productId: 'yard-classic', size: 5, quantity: 1 }], address: demoAddress, payment: { method, upiMode: 'Google Pay' } }, now)
}
function render(order, component = <OrderSuccess />) {
  return renderToStaticMarkup(<MemoryRouter initialEntries={[{ pathname: '/order-success', state: order ? { order } : null }]}><CartContext.Provider value={{ items: [{ productId: 'yard-classic', size: 5, quantity: 3 }], appliedCouponCode: null, dispatch }}>{component}</CartContext.Provider></MemoryRouter>)
}
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(now); pendingOrderStore.clear(); dispatch.mockClear() })
afterEach(() => { pendingOrderStore.clear(); vi.useRealTimers() })
describe('order confirmation', () => {
  it('renders actual order ID, date, products, variants, quantity and paid amount', () => {
    const order = snapshot()
    const html = render(order)
    for (const content of ['GOOD MOVES', order.id, '17 December 2026', '22 December 2026', 'Yard Classic', 'UK 5 · Qty 1', '₹799 each', '₹848', '₹49', 'Mock Payment Successful', 'Amount paid (simulated)', 'Google Pay', 'Continue Shopping']) expect(html).toContain(content)
    expect(html).toContain('/images/products/yard-classic.jpg')
    expect(html).not.toContain('Qty 3')
    expect(dispatch).not.toHaveBeenCalled()
  })
  it('uses COD due-on-delivery wording and never claims money collected', () => {
    const html = render(snapshot('cod'))
    expect(html).toContain('Order Confirmed')
    expect(html).toContain('Payment Due on Delivery')
    expect(html).toContain('Amount due on delivery')
    expect(html).toContain('₹848')
    expect(html).not.toContain('Amount paid')
    expect(html).not.toContain('Mock Payment Successful')
  })
  it.each([null, {}, { id: 'invalid' }])('shows no order without clearing a populated bag for %s', (data) => {
    const html = render(data)
    expect(html).toContain('No order found.')
    expect(html).toContain('Back to shopping')
    expect(html).not.toContain('GOOD MOVES')
    expect(dispatch).not.toHaveBeenCalled()
  })
  it('renders restored pending state without a router handoff', () => {
    const order = snapshot()
    pendingOrderStore.save(order)
    expect(render()).toContain(order.id)
  })
  it('suppresses checkout and its payment controls when an order is pending', () => {
    pendingOrderStore.save(snapshot())
    const html = render(null, <Checkout />)
    expect(html).not.toContain('Pay ₹')
    expect(html).not.toContain('Delivery address')
  })
})
