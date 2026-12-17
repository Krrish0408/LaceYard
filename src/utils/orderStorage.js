import { banks } from '../data/banks.js'
import { upiApps } from './paymentValidation.js'

export const ORDER_STORAGE_KEY = 'laceyard-pending-order-v1'
const MAX_AGE = 7 * 24 * 60 * 60 * 1000
const money = (value) => Number.isSafeInteger(value) && value >= 0
const text = (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 160

// Explicit allowlist: never retain address, credentials, or arbitrary extra fields.
export function sanitizeOrder(order, now = Date.now()) {
  if (!order || typeof order !== 'object' || !/^LY-[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(order.id)) return null
  if (typeof order.createdAt !== 'string' || typeof order.estimatedDeliveryAt !== 'string') return null
  const created = Date.parse(order.createdAt)
  const delivery = Date.parse(order.estimatedDeliveryAt)
  if (!Number.isFinite(created) || !Number.isFinite(delivery) || created > now + 60000 || now - created > MAX_AGE || delivery < created) return null
  if (!Array.isArray(order.items) || !order.items.length || order.items.length > 100) return null
  const items = []
  const variants = new Set()
  for (const item of order.items) {
    if (!item || !text(item.productId) || !text(item.name) || typeof item.image !== 'string' || !/^\/images\/products\/[a-z\d-]+\.(jpg|png|webp)$/.test(item.image)) return null
    if (!Number.isInteger(item.size) || item.size < 1 || item.size > 20 || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 100 || !money(item.price) || !money(item.mrp) || item.mrp < item.price) return null
    const key = `${item.productId}-${item.size}`
    if (variants.has(key)) return null
    variants.add(key)
    items.push({ productId: item.productId, name: item.name, image: item.image, size: item.size, quantity: item.quantity, price: item.price, mrp: item.mrp })
  }
  const pricing = {}
  for (const key of ['totalMrp', 'subtotal', 'productDiscount', 'couponDiscount', 'deliveryFee', 'payable', 'savings', 'remainingForFreeDelivery']) {
    if (!money(order.pricing?.[key])) return null
    pricing[key] = order.pricing[key]
  }
  // Check snapshot consistency without recalculating against today's catalogue/offers.
  if (pricing.totalMrp !== items.reduce((sum, item) => sum + item.mrp * item.quantity, 0) || pricing.subtotal !== items.reduce((sum, item) => sum + item.price * item.quantity, 0) || pricing.productDiscount !== pricing.totalMrp - pricing.subtotal || pricing.couponDiscount > pricing.subtotal || pricing.payable !== pricing.subtotal - pricing.couponDiscount + pricing.deliveryFee || pricing.savings !== pricing.productDiscount + pricing.couponDiscount || order.finalPayable !== pricing.payable || pricing.payable <= 0) return null
  if (order.appliedCoupon !== null && (typeof order.appliedCoupon !== 'string' || !/^[A-Z\d]{1,32}$/.test(order.appliedCoupon))) return null
  if (!order.appliedCoupon && pricing.couponDiscount !== 0) return null
  const method = order.payment?.method
  if (!['upi', 'card', 'bank', 'cod'].includes(method)) return null
  if (order.paymentStatus !== (method === 'cod' ? 'due_on_delivery' : 'simulated_paid') || (method === 'cod' && pricing.payable >= 5000)) return null
  const payment = { method }
  if (method === 'card') {
    if (!['Visa', 'Mastercard', 'RuPay'].includes(order.payment.network)) return null
    payment.network = order.payment.network
  }
  if (method === 'upi') {
    if (![...upiApps, 'Manual demo UPI'].includes(order.payment.provider)) return null
    payment.provider = order.payment.provider
  }
  if (method === 'bank') {
    if (!banks.includes(order.payment.bank)) return null
    payment.bank = order.payment.bank
  }
  return { id: order.id, createdAt: new Date(created).toISOString(), estimatedDeliveryAt: new Date(delivery).toISOString(), items, pricing, appliedCoupon: order.appliedCoupon, finalPayable: pricing.payable, payment, paymentStatus: order.paymentStatus }
}

// Memory fallback keeps this tab usable when sessionStorage is unavailable.
export function createOrderStore(getStorage = () => window.sessionStorage) {
  let pending
  let persisted = true
  function get() {
    if (pending !== undefined) return sanitizeOrder(pending)
    try {
      const raw = getStorage().getItem(ORDER_STORAGE_KEY)
      const saved = raw ? JSON.parse(raw) : null
      pending = saved?.version === 1 ? sanitizeOrder(saved.order) : null
      if (raw && !pending) getStorage().removeItem(ORDER_STORAGE_KEY)
    } catch {
      pending = null
      persisted = false
      try { getStorage().removeItem(ORDER_STORAGE_KEY) } catch { /* Storage may be blocked. */ }
    }
    return sanitizeOrder(pending)
  }
  return {
    get,
    save(order) {
      const safe = sanitizeOrder(order)
      if (!safe) return null
      // An existing pending order wins; a second payment must not replace it.
      const existing = get()
      if (existing) return existing
      pending = safe
      try { getStorage().setItem(ORDER_STORAGE_KEY, JSON.stringify({ version: 1, order: safe })); persisted = true }
      catch { persisted = false }
      return sanitizeOrder(pending)
    },
    clear() {
      pending = null
      try { getStorage().removeItem(ORDER_STORAGE_KEY); persisted = true }
      catch {
        persisted = false
        // Some storage adapters allow overwriting even when removal fails.
        try { getStorage().setItem(ORDER_STORAGE_KEY, 'null') } catch { /* Keep the in-memory state cleared. */ }
      }
    },
    isPersisted: () => persisted,
  }
}
export const pendingOrderStore = createOrderStore()

export function completeOrder(dispatch, navigate, store = pendingOrderStore) {
  store.clear()
  dispatch({ type: 'CLEAR' })
  navigate('/#catalogue', { replace: true, state: null })
}
