import { findProduct, sameVariant, stockFor } from './cartReducer.js'

export const CART_STORAGE_KEY = 'laceyard-cart-v1'

export function parseStoredCart(raw) {
  try {
    const data = JSON.parse(raw)
    if (!Array.isArray(data)) return []
    const items = []
    for (const entry of data) {
      if (!entry || typeof entry !== 'object' || !Number.isSafeInteger(entry.quantity) || entry.quantity < 1) continue
      const { productId, size } = entry
      const stock = stockFor(findProduct(productId), size)
      if (!stock) continue
      const existing = items.find((item) => sameVariant(item, productId, size))
      const quantity = Math.min(entry.quantity, stock)
      if (existing) existing.quantity = Math.min(existing.quantity + quantity, stock)
      else items.push({ productId, size, quantity })
    }
    return items
  } catch { return [] }
}

export function loadCart() {
  try { return parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY)) }
  catch { return [] }
}

export function saveCart(items) {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items.map(({ productId, size, quantity }) => ({ productId, size, quantity }))))
    return true
  } catch { return false } // Private browsing or full storage must not break the bag.
}
