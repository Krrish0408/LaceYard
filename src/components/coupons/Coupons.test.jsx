import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { CartContext } from '../../context/CartContext.js'
import Coupons from '../../pages/Coupons.jsx'
import Bag from '../../pages/Bag.jsx'
const items = [{ productId: 'yard-classic', size: 5, quantity: 2 }]
function render(component, entries = items, appliedCouponCode = null) {
  return renderToStaticMarkup(<MemoryRouter><CartContext.Provider value={{ items: entries, appliedCouponCode, feedback: null, itemCount: entries.reduce((sum, item) => sum + item.quantity, 0), revision: 0, dispatch: () => {} }}>{component}</CartContext.Provider></MemoryRouter>)
}
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date('2027-02-01T12:00:00+05:30')) })
afterEach(() => vi.useRealTimers())

describe('coupon screen and bag markup', () => {
  it('shows all offers, best offer, expiry, meaningful requirements and manual entry', () => {
    const html = render(<Coupons />)
    expect(html).toContain('Available Offers')
    expect(html).toContain('Unavailable Offers')
    expect(html.match(/<article/g)).toHaveLength(5)
    expect(html).toContain('Best offer')
    expect(html).toContain('Save ₹240 on this bag')
    expect(html).toContain('31 March 2027')
    expect(html).toContain('Add ₹1,401 more to unlock.')
    expect(html).toContain('id="coupon-code"')
    expect(html).toContain('href="/bag"')
  })
  it('shows empty bag guidance and disables every offer', () => {
    const html = render(<Coupons />, [])
    expect(html).toContain('Your bag is empty.')
    expect(html.match(/disabled=""/g)).toHaveLength(5)
  })
  it('indicates the applied coupon and displays its real discount in the bag', () => {
    const html = render(<Coupons />, items, 'STYLE15')
    expect(html).toContain('aria-label="Applied STYLE15"')
    const bag = render(<Bag />, items, 'STYLE15')
    expect(bag).toContain('<dt>Coupon discount</dt><dd>₹240</dd>')
    expect(bag).toContain('Checkout · ₹1,358')
    expect(bag).toContain('You save ₹1,240')
    expect(bag).toContain('Remove coupon')
  })
})
