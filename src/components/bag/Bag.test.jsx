import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { CartContext } from '../../context/CartContext.js'
import { cartReducer, initialCartState } from '../../context/cartReducer.js'
import Header from '../layout/Header.jsx'
import Bag from '../../pages/Bag.jsx'
import SizeSelector from '../products/SizeSelector.jsx'
import products from '../../data/products.js'

function renderBag(state) {
  return renderToStaticMarkup(<MemoryRouter initialEntries={['/bag']}><CartContext.Provider value={{ ...state, itemCount: state.items.reduce((total, item) => total + item.quantity, 0), dispatch: () => {} }}><Header /><Bag /></CartContext.Provider></MemoryRouter>)
}
const action = { type: 'ADD', productId: 'yard-classic', size: 5 }

describe('bag UI integration', () => {
  it('renders empty state without a checkout link', () => {
    const html = renderBag(initialCartState)
    expect(html).toContain('Your bag is empty.')
    expect(html).toContain('Continue Shopping')
    expect(html).not.toContain('href="/checkout"')
    expect(html).toContain('Shopping bag, 0 items')
  })
  it('renders the actual variant, count, pricing, coupon and checkout links after adding', () => {
    const html = renderBag(cartReducer(initialCartState, action))
    expect(html).toContain('Shopping bag, 1 item')
    expect(html).toContain('Yard Classic, UK 5')
    expect(html).toContain('Checkout · ₹848')
    expect(html).toContain('href="/coupons"')
    expect(html).toContain('href="/checkout"')
    expect(html).toContain('Add ₹201 for free delivery.')
    expect(html).toContain('<dt>Coupon discount</dt><dd>₹0</dd>')
  })
  it('updates quantity count and payable after reducer changes, then returns to empty', () => {
    let state = cartReducer(initialCartState, action)
    state = cartReducer(state, action)
    const html = renderBag(state)
    expect(html).toContain('Shopping bag, 2 items')
    expect(html).toContain('Checkout · ₹1,598')
    const empty = renderBag(cartReducer(state, { ...action, type: 'REMOVE' }))
    expect(empty).not.toContain('href="/checkout"')
    expect(empty).toContain('Shopping bag, 0 items')
  })
  it('disables the add action until a size is chosen', () => {
    const html = renderToStaticMarkup(<SizeSelector product={products[0]} onClose={() => {}} onConfirm={() => {}} confirmLabel="Add to bag" />)
    expect(html).toContain('disabled="">Add to bag</button>')
  })
  it('enables a valid selected size and renders stock errors', () => {
    const html = renderToStaticMarkup(<SizeSelector product={products[0]} initialSize={5} onClose={() => {}} onConfirm={() => {}} confirmLabel="Add to bag" error="Stock limit reached." />)
    expect(html).toContain('class="button button-dark">Add to bag</button>')
    expect(html).toContain('role="alert">Stock limit reached.')
  })
})
