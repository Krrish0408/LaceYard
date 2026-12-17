import { ChevronDown } from 'lucide-react'
import { formatPrice, getDiscount } from '../../utils/products.js'

export default function ProductCard({ product, onSelectSize }) {
  return (
    <article className="product-card">
      <button className="product-image" onClick={() => onSelectSize(product)} aria-label={`Choose a size for ${product.name}`}>
        <img src={product.image} alt={`${product.name} ${product.category.toLowerCase()} sneaker, side view`} width="1536" height="1024" loading="lazy" />
      </button>
      <div className="product-meta"><span>{product.brand}</span><span>{product.category}</span></div>
      <h3>{product.name}</h3>
      <div className="product-bottom">
        <div className="prices"><strong>{formatPrice(product.price)}</strong><del>{formatPrice(product.mrp)}</del><span className="discount">{getDiscount(product)}% off</span></div>
        <button className="size-trigger" onClick={() => onSelectSize(product)} aria-label={`Select size for ${product.name}`}>Select size <ChevronDown size={15} aria-hidden="true" /></button>
      </div>
    </article>
  )
}
