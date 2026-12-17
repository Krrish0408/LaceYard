import { useEffect, useReducer } from 'react'
import { CartContext } from './CartContext.js'
import { cartReducer } from './cartReducer.js'
import { loadCart, saveCart } from './cartStorage.js'

export default function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, () => ({ items: loadCart(), feedback: null, revision: 0 }))
  useEffect(() => { saveCart(state.items) }, [state.items])
  const itemCount = state.items.reduce((total, item) => total + item.quantity, 0)
  return <CartContext.Provider value={{ ...state, dispatch, itemCount }}>{children}</CartContext.Provider>
}
