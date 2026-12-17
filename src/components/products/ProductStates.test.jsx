import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import products from '../../data/products.js'
import ProductGrid from './ProductGrid.jsx'
import SizeSelector from './SizeSelector.jsx'
import EmptyState from '../ui/EmptyState.jsx'

const noop = () => {}

describe('catalogue component markup', () => {
  it('announces loading without rendering interactive product cards', () => {
    const html = renderToStaticMarkup(<ProductGrid products={[]} loading onSelectSize={noop} />)
    expect(html).toContain('role="status"')
    expect(html).toContain('Loading sneakers')
    expect(html).not.toContain('<article')
  })
  it('renders every product and its size entry point when loaded', () => {
    const html = renderToStaticMarkup(<ProductGrid products={products} onSelectSize={noop} />)
    expect(html.match(/<article/g)).toHaveLength(12)
    for (const product of products) expect(html).toContain(`Select size for ${product.name}`)
    expect(html).toContain('₹799')
    expect(html).toContain('<del>₹1,299</del>')
    expect(html).toContain('38% off')
  })
  it('offers a clear action for an empty result', () => {
    const html = renderToStaticMarkup(<EmptyState onClear={noop} />)
    expect(html).toContain('No pairs found.')
    expect(html).toContain('Clear filters')
    expect(html).toContain('role="status"')
  })
  it('labels the dialog, disables unavailable sizes, and includes no fake bag action', () => {
    const html = renderToStaticMarkup(<SizeSelector product={products[0]} onClose={noop} />)
    expect(html).toContain('aria-labelledby="size-title"')
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*aria-label="UK 4, unavailable"/)
    expect(html).toMatch(/<button class="size-option" aria-pressed="false" aria-label="UK 5">/)
    expect(html).not.toContain('Add to bag')
  })
})
