import { Minus, Plus } from 'lucide-react'
import { formatPrice } from '../../utils/products.js'
import useCart from '../../hooks/useCart.js'

export default function BagItem({ item, product, onChangeSize }) {
  const { dispatch } = useCart()
  const update = (type) => dispatch({ type, productId: item.productId, size: item.size })
  const atLimit = item.quantity >= product.stock[item.size]
  return (
    <article className="bag-item" aria-label={`${product.name}, UK ${item.size}`}>
      <img src={product.image} alt={`${product.name} sneaker`} width="300" height="200" />
      <div className="bag-item-details">
        <p className="eyebrow">{product.brand}</p>
        <h2>{product.name}</h2>
        <div className="bag-variant"><span>UK {item.size}</span><button className="text-button" onClick={() => onChangeSize(item)} aria-label={`Change size for ${product.name}, UK ${item.size}`}>Change size</button></div>
        <p className="prices"><strong>{formatPrice(product.price)}</strong><del>{formatPrice(product.mrp)}</del><span className="size-help">each</span></p>
        <div className="bag-item-actions">
          <div className="quantity-control" role="group" aria-label={`Quantity for ${product.name}, UK ${item.size}`}>
            <button className="icon-button" disabled={item.quantity <= 1} onClick={() => update('DECREASE')} aria-label={`Decrease quantity of ${product.name}, UK ${item.size}`}><Minus size={16} /></button>
            <span aria-label={`Quantity ${item.quantity}`}>{item.quantity}</span>
            <button className="icon-button" disabled={atLimit} onClick={() => update('INCREASE')} aria-label={`Increase quantity of ${product.name}, UK ${item.size}`}><Plus size={16} /></button>
          </div>
          <button className="text-button" onClick={() => update('REMOVE')} aria-label={`Remove ${product.name}, UK ${item.size}`}>Remove</button>
        </div>
        {atLimit && <p className="size-help">Stock limit reached for UK {item.size}.</p>}
      </div>
      <strong className="bag-line-total">{formatPrice(product.price * item.quantity)}</strong>
    </article>
  )
}
