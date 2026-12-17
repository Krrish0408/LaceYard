import { useState } from 'react'
import { Link } from 'react-router'
import { ShoppingBag, ArrowLeft } from 'lucide-react'
import useCart from '../hooks/useCart.js'
import { findProduct } from '../context/cartReducer.js'
import { calculateBagTotals } from '../utils/pricing.js'
import BagItem from '../components/bag/BagItem.jsx'
import OrderSummary from '../components/bag/OrderSummary.jsx'
import SizeSelector from '../components/products/SizeSelector.jsx'

export default function Bag() {
  const { items, itemCount, feedback, dispatch, revision, appliedCouponCode } = useCart()
  const [selectionRevision, setSelectionRevision] = useState(0)
  const [editingItem, setEditingItem] = useState(null)
  const totals = calculateBagTotals(items, undefined, appliedCouponCode)
  const changingSize = editingItem && selectionRevision === revision

  function changeSize(item) {
    dispatch({ type: 'CLEAR_FEEDBACK' })
    setSelectionRevision(revision)
    setEditingItem(item)
  }

  return (
    <section className="bag-page" aria-labelledby="bag-heading">
      <Link className="back-to-shop" to="/#catalogue"><ArrowLeft size={16} aria-hidden="true" />Continue shopping</Link>
      <div className="bag-title"><h1 id="bag-heading">Your bag<span>.</span></h1><span>{itemCount} {itemCount === 1 ? 'item' : 'items'}</span></div>
      {!items.length ? <div className="empty-state empty-bag"><ShoppingBag size={48} strokeWidth={1} aria-hidden="true" /><h2>Your next pair is out there.</h2><p>Your bag is empty. Find something that feels like you.</p><Link className="button button-primary" to="/#catalogue">Continue Shopping</Link></div> : <div className="bag-columns">
        <div className="bag-items">
          <div className="bag-list-heading"><p className="eyebrow">YOUR SELECTION</p><button className="text-button" onClick={() => dispatch({ type: 'CLEAR' })}>Clear bag</button></div>
          {feedback?.success === false && !changingSize && <p className="cart-error" role="alert">{feedback.message}</p>}
          {items.map((item) => <BagItem key={`${item.productId}-${item.size}`} item={item} product={findProduct(item.productId)} onChangeSize={changeSize} />)}
        </div>
        <OrderSummary totals={totals} appliedCouponCode={appliedCouponCode} onRemoveCoupon={() => dispatch({ type: 'REMOVE_COUPON' })} />
      </div>}
      {changingSize && <SizeSelector key={`${editingItem.productId}-${editingItem.size}`} product={findProduct(editingItem.productId)} initialSize={editingItem.size} confirmLabel="Save size" onClose={() => setEditingItem(null)} onConfirm={(newSize) => dispatch({ type: 'CHANGE_SIZE', productId: editingItem.productId, size: editingItem.size, newSize })} error={feedback?.success === false ? feedback.message : ''} />}
    </section>
  )
}
