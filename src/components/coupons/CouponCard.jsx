import { Check, Ticket } from 'lucide-react'
import { formatPrice } from '../../utils/products.js'

export default function CouponCard({ coupon, discount, reason, best, applied, onApply }) {
  const expiry = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(coupon.expiresAt))
  return (
    <article className={`coupon-card${best ? ' best-coupon' : ''}${reason ? ' unavailable-coupon' : ''}`}>
      <div className="coupon-card-top"><Ticket size={22} aria-hidden="true" /><span className="coupon-code">{coupon.code}</span>{best && <span className="offer-badge">Best offer</span>}{applied && <span className="offer-badge"><Check size={12} aria-hidden="true" /> Applied</span>}</div>
      <h3>{coupon.title}</h3>
      <p>{coupon.description}</p>
      <p className="coupon-terms">Minimum bag subtotal {formatPrice(coupon.minimumOrder)}<br />Valid through {expiry}</p>
      <div className="coupon-card-bottom"><p>{reason || `Save ${formatPrice(discount)} on this bag`}</p><button className="button button-dark" disabled={Boolean(reason) || applied} onClick={() => onApply(coupon.code)} aria-label={`${applied ? 'Applied' : 'Apply'} ${coupon.code}`}>{applied ? 'Applied' : 'Apply'}</button></div>
    </article>
  )
}
