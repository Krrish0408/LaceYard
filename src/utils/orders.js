import products from '../data/products.js'
import { detectCardNetwork, validateCheckout } from './paymentValidation.js'

export function createOrderSnapshot(input, now = Date.now()) {
  const validation = validateCheckout(input, now)
  if (!validation.valid) throw new Error('Checkout is no longer valid. Review your details and try again.')
  const { payment, address } = input
  const delivery = new Date(now)
  delivery.setDate(delivery.getDate() + 5)
  return {
    id: `LY-${globalThis.crypto.randomUUID()}`,
    createdAt: new Date(now).toISOString(),
    estimatedDeliveryAt: delivery.toISOString(),
    items: input.items.map(({ productId, size, quantity }) => {
      const product = products.find((entry) => entry.id === productId)
      return { productId, name: product.name, image: product.image, size, quantity, price: product.price, mrp: product.mrp }
    }),
    address: Object.fromEntries(['name', 'mobile', 'line', 'city', 'state', 'pin', 'type'].map((key) => [key, address[key]])),
    pricing: { ...validation.totals },
    appliedCoupon: input.couponCode || null,
    finalPayable: validation.totals.payable,
    payment: { method: payment.method, ...(payment.method === 'card' ? { network: detectCardNetwork(payment.card.number) } : {}), ...(payment.method === 'bank' ? { bank: payment.bank } : {}), ...(payment.method === 'upi' ? { provider: payment.upiMode === 'manual' ? 'Manual demo UPI' : payment.upiMode } : {}) },
    paymentStatus: payment.method === 'cod' ? 'due_on_delivery' : 'simulated_paid',
  }
}

// Synchronous lock prevents double clicks before React renders the disabled button.
export function createPaymentProcessor() {
  let timer = null
  let locked = false
  return {
    start(complete, delay = 1200) {
      if (locked) return false
      locked = true
      timer = setTimeout(() => { timer = null; complete() }, delay)
      return true
    },
    cancel() { clearTimeout(timer); timer = null; locked = false },
  }
}
