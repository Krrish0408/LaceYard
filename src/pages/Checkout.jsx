import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { ArrowLeft, ShoppingBag } from 'lucide-react'
import { pendingOrderStore } from '../utils/orderStorage.js'
import useCart from '../hooks/useCart.js'
import { findProduct } from '../context/cartReducer.js'
import { formatPrice } from '../utils/products.js'
import { demoAddress, validateCheckout } from '../utils/paymentValidation.js'
import { createOrderSnapshot, createPaymentProcessor } from '../utils/orders.js'
import AddressSection from '../components/checkout/AddressSection.jsx'
import PaymentMethods from '../components/checkout/PaymentMethods.jsx'
import OrderSummary from '../components/bag/OrderSummary.jsx'

export default function Checkout() {
  const { items, appliedCouponCode, dispatch } = useCart()
  const [address, setAddress] = useState(demoAddress)
  const [payment, setPayment] = useState({})
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [processor] = useState(createPaymentProcessor)
  const latest = useRef(null)
  const navigate = useNavigate()
  const input = { items, address, payment, couponCode: appliedCouponCode }
  const validation = validateCheckout(input)
  useEffect(() => { latest.current = { items, address, payment, couponCode: appliedCouponCode } }, [items, address, payment, appliedCouponCode])
  useEffect(() => () => processor.cancel(), [processor])
  useEffect(() => {
    if (!validation.couponValid) dispatch({ type: 'REVALIDATE_COUPON' })
  }, [validation.couponValid, dispatch])

  function submit() {
    if (pendingOrderStore.get()) {
      navigate('/order-success', { replace: true })
      return
    }
    const checked = validateCheckout(input)
    if (!checked.valid) {
      setError('Checkout has changed. Review your address, payment details and current total.')
      dispatch({ type: 'REVALIDATE_COUPON' })
      return
    }
    const started = processor.start(() => {
      const current = latest.current
      const fresh = validateCheckout(current)
      if (!fresh.valid || JSON.stringify(current) !== JSON.stringify(input) || fresh.totals.payable !== checked.totals.payable) {
        processor.cancel()
        setProcessing(false)
        setError('Your bag or offer changed during processing. Review the updated total and try again.')
        dispatch({ type: 'REVALIDATE_COUPON' })
        return
      }
      try {
        const order = pendingOrderStore.get() || pendingOrderStore.save(createOrderSnapshot(current))
        if (!order) throw new Error('Invalid order snapshot')
        setPayment({})
        navigate('/order-success', { replace: true, state: { order } })
      } catch {
        processor.cancel()
        setProcessing(false)
        setError('Unable to create this demo order. Review checkout and try again.')
      }
    })
    if (started) { setError(''); setProcessing(true) }
  }

  if (pendingOrderStore.get()) return <Navigate to="/order-success" replace />

  return <section className="checkout-page" aria-labelledby="checkout-heading"><Link className="back-to-shop" to="/bag"><ArrowLeft size={16} aria-hidden="true" />Back to bag</Link><div className="bag-title"><h1 id="checkout-heading">Checkout<span>.</span></h1><span>Demo only</span></div>{!items.length ? <div className="empty-state empty-bag"><ShoppingBag size={48} aria-hidden="true" /><h2>Your bag is empty.</h2><p>Add a pair before starting checkout.</p><Link className="button button-primary" to="/#catalogue">Continue Shopping</Link></div> : <><p className="checkout-intro">One last step to your next pair. This is a fictional order simulation.</p>{!validation.validItems && <p className="cart-error" role="alert">Some bag items are unavailable. <Link to="/bag">Review your bag</Link> before continuing.</p>}{error && <p className="cart-error" role="alert">{error}</p>}<div className="bag-columns"><fieldset disabled={processing} className="checkout-sections"><legend className="sr-only">Delivery and payment details</legend><AddressSection address={address} onSelect={setAddress} /><PaymentMethods payment={payment} onChange={setPayment} payable={validation.totals.payable} /></fieldset><OrderSummary totals={validation.totals} appliedCouponCode={validation.couponValid ? appliedCouponCode : null} onRemoveCoupon={() => dispatch({ type: 'REMOVE_COUPON' })}><ul className="checkout-items">{items.map((item) => { const product = findProduct(item.productId); return <li key={`${item.productId}-${item.size}`}>{product && <img src={product.image} alt="" />}<span><strong>{product?.name || 'Unavailable item'}</strong><small>UK {item.size} · Qty {item.quantity}</small></span></li> })}</ul><div className="checkout-action"><div><small>Final payable</small><strong>{formatPrice(validation.totals.payable)}</strong></div><button type="button" className="button button-primary" disabled={processing || !validation.valid} onClick={submit}>{processing ? <><span className="payment-spinner" aria-hidden="true" />Processing…</> : payment.method === 'cod' ? 'Place order' : `Pay ${formatPrice(validation.totals.payable)}`}</button></div><p className="checkout-note" role="status">{processing ? 'Creating your demo order. Leaving checkout cancels processing.' : !validation.valid ? 'Select an address and complete a valid payment method to continue.' : 'Ready to place your demo order.'}</p></OrderSummary></div></>}</section>
}
