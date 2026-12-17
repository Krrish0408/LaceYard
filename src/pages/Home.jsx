import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { SlidersHorizontal } from 'lucide-react'
import { CATEGORIES } from '../data/catalogueOptions.js'
import { discoverProducts } from '../utils/products.js'
import Hero from '../components/products/Hero.jsx'
import ProductGrid from '../components/products/ProductGrid.jsx'
import ProductFilters from '../components/products/ProductFilters.jsx'
import SortDropdown from '../components/products/SortDropdown.jsx'
import SizeSelector from '../components/products/SizeSelector.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [products, setProducts] = useState(null)
  const [error, setError] = useState(false)
  const [category, setCategory] = useState('All')
  const [size, setSize] = useState('')
  const [sort, setSort] = useState('featured')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)

  useEffect(() => {
    let active = true
    // Load the local catalogue asynchronously; no artificial loading delay.
    import('../data/products.js').then((module) => {
      if (active) setProducts(module.default)
    }).catch(() => { if (active) setError(true) })
    return () => { active = false }
  }, [])

  function clearFilters() {
    setCategory('All')
    setSize('')
    setSort('featured')
    setSearchParams({}, { replace: true, preventScrollReset: true })
  }

  const visibleProducts = discoverProducts(products || [], { query, category, size, sort })
  const hasFilters = query.trim() || category !== 'All' || size

  return (
    <>
      <Hero />
      <section className="catalogue" id="catalogue" aria-labelledby="catalogue-heading">
        <div className="catalogue-toolbar">
          <div className="catalogue-title"><h2 id="catalogue-heading">Shop sneakers</h2><span role="status">{products ? `${visibleProducts.length} ${visibleProducts.length === 1 ? 'style' : 'styles'}` : 'Loading…'}</span></div>
          <div className="catalogue-controls">
            <button className="filter-toggle" aria-expanded={filtersOpen} aria-controls="product-filters" onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={17} aria-hidden="true" /> Filter{size && ' (1)'}</button>
            <SortDropdown value={sort} onChange={setSort} />
          </div>
        </div>
        <div className="categories" aria-label="Sneaker categories">{CATEGORIES.map((value) => <button key={value} aria-pressed={category === value} onClick={() => setCategory(value)}>{value === 'High-Top' ? 'High-tops' : value}</button>)}</div>
        {filtersOpen && <ProductFilters size={size} onSizeChange={setSize} onClear={clearFilters} />}
        {hasFilters && <div className="active-filters"><span>{query.trim() && `Search: “${query.trim()}”`}{size && ` · UK ${size}`}{category !== 'All' && ` · ${category}`}</span><button className="text-button" onClick={clearFilters}>Clear filters</button></div>}
        {error ? <div className="empty-state" role="alert"><h3>We couldn’t load the sneakers.</h3><p>Please refresh the page to try again.</p></div> : products && visibleProducts.length === 0 ? <EmptyState onClear={clearFilters} /> : <ProductGrid products={visibleProducts} onSelectSize={setSelectedProduct} loading={!products} />}
      </section>
      {selectedProduct && <SizeSelector key={selectedProduct.id} product={selectedProduct} onClose={() => setSelectedProduct(null)} />}
    </>
  )
}
