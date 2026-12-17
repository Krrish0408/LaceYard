import { Link } from 'react-router'
import { ArrowRight, Ticket, Truck } from 'lucide-react'
import { formatPrice } from '../../utils/products.js'

export default function OrderSummary({ totals, appliedCouponCode, onRemoveCoupon, children }) {
  return (
    <aside className="order-summary" aria-labelledby="summary-heading">
      <h2 id="summary-heading">Order summary</h2>
      <div className="delivery-progress">
        <p><Truck size={18} aria-hidden="true" />{totals.remainingForFreeDelivery ? `Add ${formatPrice(totals.remainingForFreeDelivery)} for free delivery.` : 'You’ve unlocked free delivery.'}</p>
        <progress max="1000" value={Math.min(totals.subtotal, 1000)} aria-label="Progress towards free delivery" />
      </div>
      <dl className="price-breakdown">
        <div><dt>Total MRP</dt><dd>{formatPrice(totals.totalMrp)}</dd></div>
        <div><dt>Product discount</dt><dd>−{formatPrice(totals.productDiscount)}</dd></div>
        <div><dt>Subtotal</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
        <div><dt>Coupon discount</dt><dd>{formatPrice(totals.couponDiscount)}</dd></div>
        <div><dt>Delivery</dt><dd>{totals.deliveryFee ? formatPrice(totals.deliveryFee) : 'Free'}</dd></div>
        <div className="payable"><dt>Total payable</dt><dd>{formatPrice(totals.payable)}</dd></div>
      </dl>
      <p className="savings">You save {formatPrice(totals.savings)} on your pairs.</p>
      {appliedCouponCode && <div className="applied-coupon"><div><span className="eyebrow">APPLIED COUPON</span><strong>{appliedCouponCode}</strong></div><button className="text-button" onClick={onRemoveCoupon}>Remove coupon</button></div>}
      <Link className="coupon-link" to="/coupons"><Ticket size={19} aria-hidden="true" /><span>View coupons</span><ArrowRight size={18} aria-hidden="true" /></Link>
      {children || <div className="bag-checkout"><Link className="button button-primary" to="/checkout">Checkout · {formatPrice(totals.payable)}<ArrowRight size={18} aria-hidden="true" /></Link></div>}
    </aside>
  )
}
