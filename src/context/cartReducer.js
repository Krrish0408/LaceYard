import products from '../data/products.js'

export const initialCartState = { items: [], feedback: null, revision: 0 }
export const findProduct = (id) => products.find((product) => product.id === id)
export const sameVariant = (item, productId, size) => item.productId === productId && item.size === size
export const stockFor = (product, size) => Number.isInteger(size) ? (product?.stock[size] ?? 0) : 0

export function cartReducer(state, action) {
  const { productId, size } = action
  const product = findProduct(productId)
  const item = state.items.find((entry) => sameVariant(entry, productId, size))
  const fail = (message) => ({ ...state, feedback: { success: false, action: action.type, message } })
  // A successful update advances the revision so open variant dialogs close only after success.
  const done = (items, message) => ({ items, revision: (state.revision ?? 0) + 1, feedback: { success: true, action: action.type, message } })

  switch (action.type) {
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
