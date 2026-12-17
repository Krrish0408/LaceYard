import { calculateCouponDiscount, findCoupon } from './coupons.js'
import products from '../data/products.js'

export function calculateBagTotals(items, catalogue = products, couponCode = null, now = Date.now()) {
  let totalMrp = 0
  let subtotal = 0
  for (const item of items) {
    const product = catalogue.find((entry) => entry.id === item.productId)
    if (!product || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || !Number.isInteger(item.size) || !(product.stock[item.size] >= item.quantity)) continue
    totalMrp += product.mrp * item.quantity
    subtotal += product.price * item.quantity
  }
  const productDiscount = totalMrp - subtotal
  const couponDiscount = calculateCouponDiscount(findCoupon(couponCode), subtotal, now)
  const deliveryFee = subtotal === 0 || subtotal > 999 ? 0 : 49
  const payable = subtotal - couponDiscount + deliveryFee
  const savings = productDiscount + couponDiscount
  const remainingForFreeDelivery = Math.max(0, 1000 - subtotal)
  return { totalMrp, subtotal, productDiscount, couponDiscount, deliveryFee, payable, savings, remainingForFreeDelivery }
}
