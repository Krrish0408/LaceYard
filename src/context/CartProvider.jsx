import { useEffect, useReducer } from 'react'
import { CartContext } from './CartContext.js'
import { cartReducer } from './cartReducer.js'
import { loadCartState, saveCart } from './cartStorage.js'

export default function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, loadCartState)
  useEffect(() => { saveCart(state.items, state.appliedCouponCode) }, [state.items, state.appliedCouponCode])
  useEffect(() => {
    if (!state.appliedCouponCode) return
    const revalidate = () => dispatch({ type: 'REVALIDATE_COUPON', now: Date.now() })
    const timer = window.setInterval(revalidate, 60000)
    window.addEventListener('focus', revalidate)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', revalidate) }
  }, [state.appliedCouponCode])
  const itemCount = state.items.reduce((total, item) => total + item.quantity, 0)
  return <CartContext.Provider value={{ ...state, dispatch, itemCount }}>{children}</CartContext.Provider>
}
