import coupons from '../data/coupons.js'
import { formatPrice } from './products.js'

export const normalizeCouponCode = (code) => typeof code === 'string' ? code.trim().toUpperCase() : ''
export const findCoupon = (code, offers = coupons) => offers.find((coupon) => coupon.code === normalizeCouponCode(code))
export const isCouponExpired = (coupon, now = Date.now()) => !Number.isFinite(Date.parse(coupon.expiresAt)) || Number(now) > Date.parse(coupon.expiresAt)

export function validateCoupon(coupon, subtotal, now = Date.now()) {
  if (!coupon) return { eligible: false, reason: 'That coupon code is not recognised. Please check it and try again.' }
  if (isCouponExpired(coupon, now)) return { eligible: false, reason: 'This offer has expired.' }
  if (!Number.isFinite(subtotal) || subtotal <= 0) return { eligible: false, reason: 'Add a pair to your bag to unlock offers.' }
  if (subtotal < coupon.minimumOrder) return { eligible: false, reason: `Add ${formatPrice(coupon.minimumOrder - subtotal)} more to unlock.` }
  return { eligible: true, reason: '' }
}

export function calculateCouponDiscount(coupon, subtotal, now = Date.now()) {
  if (!validateCoupon(coupon, subtotal, now).eligible) return 0
  const discount = coupon.type === 'flat' ? coupon.value : Math.round(subtotal * coupon.value / 100)
  return Math.max(0, Math.min(discount, coupon.maxDiscount ?? Infinity, subtotal))
}

export function findBestCoupon(subtotal, now = Date.now(), offers = coupons) {
  // Catalogue order breaks equal-discount ties consistently.
  return offers.reduce((best, coupon) => {
    const discount = calculateCouponDiscount(coupon, subtotal, now)
    return discount > (best ? calculateCouponDiscount(best, subtotal, now) : 0) ? coupon : best
  }, null)
}
