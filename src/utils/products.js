export const formatPrice = (price) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
}).format(price)

export const getDiscount = (product) => Math.round((1 - product.price / product.mrp) * 100)
export const isSizeAvailable = (product, size) => (product.stock[size] ?? 0) > 0

export function discoverProducts(products, { query = '', category = 'All', size = '', sort = 'featured' }) {
  const search = query.trim().toLowerCase()
  const results = products.filter((product) =>
    (category === 'All' || product.category === category) &&
    (!size || isSizeAvailable(product, size)) &&
    `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(search),
  )
  if (sort === 'price-low') results.sort((a, b) => a.price - b.price)
  if (sort === 'price-high') results.sort((a, b) => b.price - a.price)
  if (sort === 'discount') results.sort((a, b) => (1 - b.price / b.mrp) - (1 - a.price / a.mrp))
  return results
}
