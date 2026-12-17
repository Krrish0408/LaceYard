import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { CartContext } from '../../context/CartContext.js'
import Checkout from '../../pages/Checkout.jsx'
import PaymentMethods from './PaymentMethods.jsx'
function renderCheckout(items = [], appliedCouponCode = null) {
  return renderToStaticMarkup(<MemoryRouter><CartContext.Provider value={{ items, appliedCouponCode, dispatch: () => {} }}><Checkout /></CartContext.Provider></MemoryRouter>)
}
describe('checkout UI', () => {
  it('shows empty bag recovery without a payment action', () => { const html = renderCheckout(); expect(html).toContain('Your bag is empty.'); expect(html).not.toContain('Pay ₹') })
  it('renders shared totals, items and a disabled action before payment selection', () => {
    const html = renderCheckout([{ productId: 'yard-classic', size: 5, quantity: 1 }])
    expect(html).toContain('disabled="">Pay ₹848')
    expect(html).toContain('Yard Classic')
    expect(html).toContain('UK 5 · Qty 1')
    expect(html).toContain('Fictional demo address')
  })
  it('disables COD at 5000 and explains the rule', () => {
    const html = renderToStaticMarkup(<PaymentMethods payment={{}} onChange={() => {}} payable={5000} />)
    expect(html).toMatch(/<input[^>]*disabled=""[^>]*\/>Cash on Delivery/)
    expect(html).toContain('below ₹5,000')
  })
})
