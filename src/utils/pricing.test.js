import { describe, expect, it } from 'vitest'
import { calculateBagTotals } from './pricing.js'
const item = (productId, quantity = 1, size = 5) => ({ productId, quantity, size })

describe('bag pricing', () => {
  it('returns zero charges for an empty bag', () => {
    const totals = calculateBagTotals([])
    for (const key of ['totalMrp', 'subtotal', 'productDiscount', 'couponDiscount', 'deliveryFee', 'payable', 'savings']) expect(totals[key]).toBe(0)
  })
  it('charges ₹848 for one ₹799 pair', () => {
    expect(calculateBagTotals([item('yard-classic')])).toMatchObject({ subtotal: 799, deliveryFee: 49, payable: 848, remainingForFreeDelivery: 201 })
  })
  it('charges ₹49 at exactly ₹999 and requires ₹1 more', () => {
    expect(calculateBagTotals([item('aero-motion')])).toMatchObject({ subtotal: 999, deliveryFee: 49, payable: 1048, remainingForFreeDelivery: 1 })
  })
  it('provides free delivery at exactly ₹1,000', () => {
    const catalogue = [{ id: 'boundary', price: 1000, mrp: 1500, stock: { 5: 1 } }]
    expect(calculateBagTotals([item('boundary')], catalogue)).toMatchObject({ subtotal: 1000, deliveryFee: 0, payable: 1000, remainingForFreeDelivery: 0 })
  })
  it('derives total MRP, discounts, subtotal, savings and payable using quantities', () => {
    expect(calculateBagTotals([item('yard-classic', 2), item('court-low')])).toEqual({ totalMrp: 5097, subtotal: 3097, productDiscount: 2000, couponDiscount: 0, deliveryFee: 0, payable: 3097, savings: 2000, remainingForFreeDelivery: 0 })
  })
  it('does not charge for invalid products or invalid quantities', () => {
    expect(calculateBagTotals([item('missing'), item('yard-classic', -1), item('yard-classic', 999), item('yard-classic', 1, 4)]).payable).toBe(0)
  })
})
