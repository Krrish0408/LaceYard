import { calculateBagTotals } from '../utils/pricing.js'
import { findCoupon, normalizeCouponCode, validateCoupon } from '../utils/coupons.js'
import products from '../data/products.js'

export const initialCartState = { items: [], feedback: null, revision: 0, appliedCouponCode: null }
export const findProduct = (id) => products.find((product) => product.id === id)
export const sameVariant = (item, productId, size) => item.productId === productId && item.size === size
export const stockFor = (product, size) => Number.isInteger(size) ? (product?.stock[size] ?? 0) : 0

export function cartReducer(state, action) {
  const now = action.now ?? Date.now()
  const { productId, size } = action
  const product = findProduct(productId)
  const item = state.items.find((entry) => sameVariant(entry, productId, size))
  const fail = (message) => ({ ...state, feedback: { success: false, action: action.type, message } })
  // A successful update advances the revision so open variant dialogs close only after success.
  const done = (items, message, code = state.appliedCouponCode ?? null) => {
    const subtotal = calculateBagTotals(items).subtotal
    const validation = code ? validateCoupon(findCoupon(code), subtotal, now) : null
    if (validation && !validation.eligible) {
      message += ` ${code} was removed: ${validation.reason}`
      code = null
    }
    return { items, appliedCouponCode: code, revision: (state.revision ?? 0) + 1, feedback: { success: true, action: action.type, message } }
  }

  switch (action.type) {
    case 'APPLY_COUPON': {
      const code = normalizeCouponCode(action.code)
      if (!code) return fail('Enter a coupon code first.')
      const validation = validateCoupon(findCoupon(code), calculateBagTotals(state.items).subtotal, now)
      if (!validation.eligible) return fail(validation.reason)
      if (code === state.appliedCouponCode) return fail(`${code} is already applied to your bag.`)
      return done(state.items, `${code} applied to your bag.`, code)
    }
    case 'REMOVE_COUPON': return done(state.items, 'Coupon removed from your bag.', null)
    case 'REVALIDATE_COUPON': {
      if (!state.appliedCouponCode || validateCoupon(findCoupon(state.appliedCouponCode), calculateBagTotals(state.items).subtotal, now).eligible) return state
      return done(state.items, 'Your offers have been updated.')
    }
    case 'CLEAR_FEEDBACK': return { ...state, feedback: null }
    case 'CLEAR': return done([], 'Your bag has been cleared.')
    case 'ADD':
    case 'INCREASE': {
      const stock = stockFor(product, size)
      if (!stock) return fail('This product or size is unavailable. Please choose another size.')
      if (action.type === 'INCREASE' && !item) return fail('This item is no longer in your bag.')
      if ((item?.quantity ?? 0) >= stock) return fail(`Only ${stock} available in UK ${size}. You already have the stock limit in your bag.`)
      const items = item
        ? state.items.map((entry) => entry === item ? { ...entry, quantity: entry.quantity + 1 } : entry)
        : [...state.items, { productId, size, quantity: 1 }]
      return done(items, `${product.name}, UK ${size} ${action.type === 'ADD' ? 'added to your bag.' : 'quantity increased.'}`)
    }
    case 'DECREASE':
      if (!item) return fail('This item is no longer in your bag.')
      if (item.quantity <= 1) return fail('Minimum quantity is 1. Use Remove to take this pair out of your bag.')
      return done(state.items.map((entry) => entry === item ? { ...entry, quantity: entry.quantity - 1 } : entry), 'Quantity decreased.')
    case 'REMOVE':
      if (!item) return fail('This item is no longer in your bag.')
      return done(state.items.filter((entry) => entry !== item), 'Item removed from your bag.')
    case 'CHANGE_SIZE': {
      if (!item) return fail('This item is no longer in your bag.')
      const newSize = action.newSize
      const stock = stockFor(product, newSize)
      if (!stock) return fail('This size is unavailable. Please choose another size.')
      if (size === newSize) return done(state.items, `UK ${size} kept for ${product.name}.`)
      const target = state.items.find((entry) => sameVariant(entry, productId, newSize))
      const quantity = item.quantity + (target?.quantity ?? 0)
      if (quantity > stock) return fail(`Only ${stock} available in UK ${newSize}. Changing size would require ${quantity}; your bag has not changed.`)
      const items = target
        ? state.items.filter((entry) => entry !== item).map((entry) => entry === target ? { ...entry, quantity } : entry)
        : state.items.map((entry) => entry === item ? { ...entry, size: newSize } : entry)
      return done(items, `${product.name} changed to UK ${newSize}${target ? ' and combined with your existing pair' : ''}.`)
    }
    default: return state
  }
}
