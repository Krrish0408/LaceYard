import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Check, ArrowRight, ShoppingBag } from 'lucide-react'
import useCart from '../hooks/useCart.js'
import { completeOrder, pendingOrderStore, sanitizeOrder } from '../utils/orderStorage.js'
import { formatPrice } from '../utils/products.js'

const date = (value, includeTime = false) => new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'long', ...(includeTime ? { timeStyle: 'short' } : {}), timeZone: 'Asia/Kolkata',
}).format(new Date(value))

export default function OrderSuccess() {
  const { state, pathname } = useLocation()
  const navigate = useNavigate()
  const { dispatch } = useCart()
  const [order] = useState(() => pendingOrderStore.get() || sanitizeOrder(state?.order))
  const storageAvailable = pendingOrderStore.isPersisted()

  useEffect(() => {
    if (order) pendingOrderStore.save(order)
    // Consume the handoff so browser history cannot revive a completed order.
    if (state) navigate(pathname, { replace: true, state: null })
  }, [order, state, pathname, navigate])

  if (!order) return (
    <section className="empty-state empty-bag" aria-labelledby="no-order-heading">
      <ShoppingBag size={48} strokeWidth={1} aria-hidden="true" />
      <h1 id="no-order-heading">No order found.</h1>
      <p>There’s no pending demo order to show. Your shopping bag is unchanged.</p>
      <Link className="button button-primary" to="/#catalogue">Back to shopping<ArrowRight size={18} aria-hidden="true" /></Link>
    </section>
  )

  const cod = order.payment.method === 'cod'
  const method = { upi: `UPI · ${order.payment.provider}`, card: `Demo card · ${order.payment.network}`, bank: `Net banking · ${order.payment.bank}`, cod: 'Cash on Delivery' }[order.payment.method]
  const totals = order.pricing
  return (
    <section className="order-success" aria-labelledby="success-heading">
      <header className="success-intro">
        <span className="success-check"><Check size={38} strokeWidth={1.5} aria-hidden="true" /></span>
        <p className="eyebrow">LACEYARD / DEMO ORDER</p>
        <h1 id="success-heading">GOOD MOVES<span>.</span></h1>
        <h2>Order Confirmed</h2>
        <p>Your next pair is lined up. This is a simulation; no real payment or delivery will take place.</p>
      </header>
      {!storageAvailable && <p className="cart-error" role="status">Session storage is unavailable. Your confirmation works in this tab, but may be lost on refresh.</p>}
      <dl className="confirmation-details">
        <div><dt>Order ID</dt><dd>{order.id}</dd></div>
        <div><dt>Order date & time (IST)</dt><dd><time dateTime={order.createdAt}>{date(order.createdAt, true)}</time></dd></div>
        <div><dt>Estimated delivery (demo)</dt><dd><time dateTime={order.estimatedDeliveryAt}>{date(order.estimatedDeliveryAt)}</time></dd></div>
        <div><dt>Payment method</dt><dd>{method}</dd></div>
        <div><dt>Payment status</dt><dd>{cod ? 'Payment Due on Delivery' : 'Mock Payment Successful'}</dd></div>
        <div className="confirmation-amount"><dt>{cod ? 'Amount due on delivery' : 'Amount paid (simulated)'}</dt><dd>{formatPrice(order.finalPayable)}</dd></div>
      </dl>
      <div className="confirmation-columns">
        <section className="confirmation-products" aria-labelledby="purchased-heading">
          <h2 id="purchased-heading">Your pairs</h2>
          <ul>{order.items.map((item) => (
            <li key={`${item.productId}-${item.size}`}>
              <img src={item.image} alt={item.name} />
              <div><h3>{item.name}</h3><p>UK {item.size} · Qty {item.quantity}</p><p>{formatPrice(item.price)} each <del>{formatPrice(item.mrp)}</del></p><strong>{formatPrice(item.price * item.quantity)}</strong></div>
            </li>
          ))}</ul>
        </section>
        <section className="confirmation-pricing" aria-labelledby="confirmation-summary">
          <h2 id="confirmation-summary">Order summary</h2>
          <dl className="price-breakdown">
            <div><dt>Total MRP</dt><dd>{formatPrice(totals.totalMrp)}</dd></div>
            <div><dt>Product discount</dt><dd>−{formatPrice(totals.productDiscount)}</dd></div>
            <div><dt>Subtotal</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
            <div><dt>Coupon discount{order.appliedCoupon && <small className="confirmation-coupon">{order.appliedCoupon}</small>}</dt><dd>−{formatPrice(totals.couponDiscount)}</dd></div>
            <div><dt>Delivery fee</dt><dd>{totals.deliveryFee ? formatPrice(totals.deliveryFee) : 'Free'}</dd></div>
            <div className="payable"><dt>{cod ? 'Due on delivery' : 'Total paid (simulated)'}</dt><dd>{formatPrice(order.finalPayable)}</dd></div>
          </dl>
        </section>
      </div>
      <div className="confirmation-action">
        <button className="button button-primary" onClick={() => completeOrder(dispatch, navigate)}>Continue Shopping<ArrowRight size={18} aria-hidden="true" /></button>
        <p>This completes your demo order and clears your bag and coupon.</p>
      </div>
    </section>
  )
}
