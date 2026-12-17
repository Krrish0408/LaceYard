import ProductCard from './ProductCard.jsx'

export default function ProductGrid({ products, onSelectSize, loading }) {
  if (loading) return (
    <div role="status" aria-label="Loading sneakers">
      <p className="loading-label">Loading sneakers…</p>
      <div className="product-grid" aria-hidden="true">{[1, 2, 3, 4, 5, 6].map((item) => <div key={item} className="product-skeleton" />)}</div>
    </div>
  )
  return <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} onSelectSize={onSelectSize} />)}</div>
}
