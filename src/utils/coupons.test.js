import { describe, expect, it } from 'vitest'
import coupons from '../data/coupons.js'
import { calculateCouponDiscount, findBestCoupon, findCoupon, isCouponExpired, normalizeCouponCode, validateCoupon } from './coupons.js'
import { calculateBagTotals } from './pricing.js'
const now = Date.parse('2027-02-01T12:00:00+05:30')

describe('coupon engine', () => {
  it('normalizes manual codes and finds only recognised offers', () => {
    expect(normalizeCouponCode('  style15  ')).toBe('STYLE15')
    expect(findCoupon('  wElCoMe200 ').code).toBe('WELCOME200')
    expect(findCoupon('unknown')).toBeUndefined()
    expect(normalizeCouponCode(null)).toBe('')
    expect(validateCoupon(undefined, 5000, now).reason).toContain('not recognised')
  })
  it.each(coupons.map((coupon) => [coupon.code, coupon]))('%s uses inclusive minimum order boundaries', (_, coupon) => {
    expect(validateCoupon(coupon, coupon.minimumOrder - 1, now)).toEqual({ eligible: false, reason: 'Add ₹1 more to unlock.' })
    expect(validateCoupon(coupon, coupon.minimumOrder, now).eligible).toBe(true)
  })
  it('keeps expiry inclusive through the end of 31 March in India', () => {
    const coupon = coupons[0]
    const lastMillisecond = Date.parse(coupon.expiresAt)
    expect(isCouponExpired(coupon, lastMillisecond)).toBe(false)
    expect(isCouponExpired(coupon, lastMillisecond + 1)).toBe(true)
    expect(validateCoupon(coupon, 5000, lastMillisecond + 1).reason).toContain('expired')
    expect(calculateCouponDiscount(coupon, 5000, lastMillisecond + 1)).toBe(0)
  })
  it('unlocks no offers for an empty bag', () => {
    expect(findBestCoupon(0, now)).toBeNull()
    for (const coupon of coupons) expect(validateCoupon(coupon, 0, now).eligible).toBe(false)
  })
  it('calculates flat discounts', () => {
    expect(calculateCouponDiscount(findCoupon('WELCOME200'), 999, now)).toBe(200)
    expect(calculateCouponDiscount(findCoupon('KICKS500'), 2999, now)).toBe(500)
  })
  it('rounds percentage discounts to the nearest whole rupee', () => {
    expect(calculateCouponDiscount(findCoupon('STYLE15'), 799, now)).toBe(120)
    expect(calculateCouponDiscount(findCoupon('FLASH10'), 499, now)).toBe(50)
    expect(calculateCouponDiscount(findCoupon('STYLE15'), 810, now)).toBe(122)
  })
  it('enforces every percentage cap and never exceeds the subtotal', () => {
    expect(calculateCouponDiscount(findCoupon('STYLE15'), 10000, now)).toBe(300)
    expect(calculateCouponDiscount(findCoupon('FLASH10'), 10000, now)).toBe(200)
    expect(calculateCouponDiscount(findCoupon('PREMIUM20'), 10000, now)).toBe(1000)
    expect(calculateCouponDiscount({ ...coupons[0], minimumOrder: 1, value: 5000 }, 100, now)).toBe(100)
  })
  it('chooses the highest eligible discount at different bag values', () => {
    expect(findBestCoupon(499, now).code).toBe('FLASH10')
    expect(findBestCoupon(799, now).code).toBe('STYLE15')
    expect(findBestCoupon(999, now).code).toBe('WELCOME200')
    expect(findBestCoupon(2000, now).code).toBe('STYLE15')
    expect(findBestCoupon(2999, now).code).toBe('KICKS500')
    expect(findBestCoupon(4999, now).code).toBe('PREMIUM20')
    expect(findBestCoupon(50000, Date.parse('2027-04-01T00:00:00+05:30'))).toBeNull()
  })
  it('calculates payable and savings without changing delivery eligibility', () => {
    const items = [{ productId: 'aero-motion', size: 5, quantity: 1 }]
    expect(calculateBagTotals(items, undefined, 'WELCOME200', now)).toMatchObject({ subtotal: 999, couponDiscount: 200, deliveryFee: 49, payable: 848, savings: 900 })
    const freeDelivery = [{ productId: 'yard-classic', size: 5, quantity: 2 }]
    expect(calculateBagTotals(freeDelivery, undefined, 'STYLE15', now)).toMatchObject({ subtotal: 1598, couponDiscount: 240, deliveryFee: 0, payable: 1358, savings: 1240 })
    expect(calculateBagTotals([], undefined, 'WELCOME200', now).payable).toBe(0)
  })
})
