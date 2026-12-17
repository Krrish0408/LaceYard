import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowLeft, Ticket } from 'lucide-react'
import coupons from '../data/coupons.js'
import useCart from '../hooks/useCart.js'
import { calculateBagTotals } from '../utils/pricing.js'
import { calculateCouponDiscount, findBestCoupon, validateCoupon } from '../utils/coupons.js'
import { formatPrice } from '../utils/products.js'
import CouponCard from '../components/coupons/CouponCard.jsx'

export default function Coupons() {
  const { items, appliedCouponCode, dispatch, feedback } = useCart()
  const [code, setCode] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const navigate = useNavigate()
  const subtotal = calculateBagTotals(items).subtotal
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const updateTime = () => setNow(Date.now())
    const timer = window.setInterval(updateTime, 60000)
    window.addEventListener('focus', updateTime)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', updateTime) }
  }, [])
  const best = findBestCoupon(subtotal, now)
  const offers = coupons.map((coupon) => ({ coupon, ...validateCoupon(coupon, subtotal, now), discount: calculateCouponDiscount(coupon, subtotal, now) }))
  const available = offers.filter((offer) => offer.eligible)
  const unavailable = offers.filter((offer) => !offer.eligible)
  const error = submitted && feedback?.action === 'APPLY_COUPON' && !feedback.success ? feedback.message : ''

  useEffect(() => {
    if (submitted && feedback?.action === 'APPLY_COUPON' && feedback.success) navigate('/bag')
  }, [submitted, feedback, navigate])

  function applyCoupon(value) {
    setSubmitted(true)
    dispatch({ type: 'APPLY_COUPON', code: value, now: Date.now() })
  }

  function renderOffer({ coupon, discount, reason }) {
    return <CouponCard key={coupon.id} coupon={coupon} discount={discount} reason={reason} best={best?.id === coupon.id} applied={appliedCouponCode === coupon.code} onApply={applyCoupon} />
  }

  return (
    <section className="coupons-page" aria-labelledby="coupons-heading">
      <Link className="back-to-shop" to="/bag"><ArrowLeft size={16} aria-hidden="true" />Back to bag</Link>
      <div className="bag-title"><h1 id="coupons-heading">A better deal<span>.</span></h1></div>
      <p className="coupons-intro">Your next pair, for a little less. One offer per bag.</p>
      <div className="coupon-entry">
        <div><Ticket size={26} aria-hidden="true" /><h2>Have a code?</h2><p>Bag subtotal <strong>{formatPrice(subtotal)}</strong></p></div>
        <form onSubmit={(event) => { event.preventDefault(); applyCoupon(code) }}>
          <label htmlFor="coupon-code">Coupon code</label>
          <div className="coupon-input-row"><input id="coupon-code" value={code} onChange={(event) => setCode(event.target.value)} placeholder="Enter coupon code" autoComplete="off" spellCheck={false} aria-invalid={Boolean(error)} aria-describedby={error ? 'coupon-error' : undefined} /><button className="button button-primary" type="submit">Apply</button></div>
          {error && <p id="coupon-error" className="cart-error" role="alert">{error}</p>}
        </form>
      </div>
      {appliedCouponCode && <p className="current-offer" role="status"><strong>{appliedCouponCode}</strong> is applied. Choosing another eligible offer will replace it.</p>}
      <section aria-labelledby="available-offers"><div className="offers-heading"><h2 id="available-offers">Available Offers</h2><span>{available.length} offers</span></div>
        {available.length ? <div className="coupon-grid">{available.map(renderOffer)}</div> : <p className="no-offers">{items.length ? 'No offers are available for this bag right now. See the requirements below.' : 'Your bag is empty. Add your next pair to unlock an offer.'} <Link to="/#catalogue">Explore sneakers</Link></p>}
      </section>
      <section aria-labelledby="unavailable-offers"><div className="offers-heading"><h2 id="unavailable-offers">Unavailable Offers</h2><span>{unavailable.length} offers</span></div>
        {unavailable.length ? <div className="coupon-grid">{unavailable.map(renderOffer)}</div> : <p className="no-offers">Your bag qualifies for every current offer.</p>}
      </section>
    </section>
  )
}
