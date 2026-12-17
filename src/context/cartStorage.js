import { calculateBagTotals } from '../utils/pricing.js'
import { findCoupon, normalizeCouponCode, validateCoupon } from '../utils/coupons.js'
import { findProduct, sameVariant, stockFor } from './cartReducer.js'

export const CART_STORAGE_KEY = 'laceyard-cart-v1'

export function parseStoredCart(raw) {
  try {
    const parsed = JSON.parse(raw)
    const data = Array.isArray(parsed) ? parsed : parsed?.items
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

export function saveCart(items, appliedCouponCode) {
  try {
    const essentials = items.map(({ productId, size, quantity }) => ({ productId, size, quantity }))
    // Keep the legacy one-argument API; the provider writes the new object format.
    const data = appliedCouponCode === undefined ? essentials : { items: essentials, appliedCouponCode }
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(data))
    return true
  } catch { return false } // Private browsing or full storage must not break the bag.
}

export function restoreCartState(raw, now = Date.now()) {
  const items = parseStoredCart(raw)
  let appliedCouponCode = null
  let feedback = null
  try {
    const data = JSON.parse(raw)
    const savedCode = !Array.isArray(data) ? data?.appliedCouponCode : null
    if (savedCode != null) {
      const code = normalizeCouponCode(savedCode)
      const validation = validateCoupon(findCoupon(code), calculateBagTotals(items).subtotal, now)
      if (validation.eligible) appliedCouponCode = code
      else feedback = { success: true, action: 'RESTORE', message: `Your saved coupon was removed: ${validation.reason}` }
    }
  } catch { /* Invalid JSON restores an empty bag. */ }
  return { items, appliedCouponCode, feedback, revision: 0 }
}

export function loadCartState() {
  try { return restoreCartState(window.localStorage.getItem(CART_STORAGE_KEY)) }
  catch { return restoreCartState(null) }
}
