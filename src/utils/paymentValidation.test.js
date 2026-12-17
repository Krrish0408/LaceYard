import { describe, it, expect } from 'vitest'
import { demoAddress, demoCards, validateAddress, validUpi, formatCardNumber, formatExpiry, detectCardNetwork, validateCard, validExpiry, validCvv, validBank, eligibleCod, validPayment, validateCheckout } from './paymentValidation.js'
import { calculateBagTotals } from './pricing.js'
const now = new Date('2026-12-17T12:00:00Z')
const card = { number: demoCards.Visa, expiry: '12/28', cvv: '123', name: 'Demo Shopper' }
export const checkoutFixture = { items: [{ productId: 'yard-classic', size: 5, quantity: 1 }], address: demoAddress, payment: { method: 'upi', upiMode: 'Google Pay' }, couponCode: null }
describe('checkout validation', () => {
  it('requires every address field and accepts fictional details', () => {
    expect(Object.keys(validateAddress({}))).toHaveLength(7)
    expect(validateAddress(demoAddress)).toEqual({})
    expect(validateAddress({ ...demoAddress, mobile: '123', pin: '012345', type: 'Office', name: ' ' })).toEqual(expect.objectContaining({ mobile: expect.any(String), pin: expect.any(String), type: expect.any(String), name: expect.any(String) }))
  })
  it.each(['demo@upi', 'demo.shopper@okbank', 'demo_1@paytm'])('accepts demo UPI %s', (value) => expect(validUpi(value)).toBe(true))
  it.each(['', 'demo', '@upi', 'demo@', 'demo @upi', 'demo@upi@bank'])('rejects malformed UPI %s', (value) => expect(validUpi(value)).toBe(false))
  it('formats card numbers and expiry', () => {
    expect(formatCardNumber('400000000000000099')).toBe('4000 0000 0000 0000')
    expect(formatExpiry('1228')).toBe('12/28')
    expect(formatExpiry('1')).toBe('1')
  })
  it.each(Object.entries(demoCards))('detects and accepts fictional %s', (network, number) => {
    expect(detectCardNetwork(number)).toBe(network)
    expect(validateCard({ ...card, number }, now)).toEqual({})
  })
  it('detects Mastercard 2-series and unknown prefixes', () => {
    expect(detectCardNetwork('2220000000000000')).toBe('Unknown')
    expect(detectCardNetwork('2222000000000000')).toBe('Mastercard')
    expect(detectCardNetwork('9999')).toBe('Unknown')
  })
  it('rejects unlisted numbers even if length is correct', () => {
    expect(validateCard({ ...card, number: '4111111111111111' }, now).number).toBeTruthy()
    expect(validateCard({ ...card, number: '4000' }, now).number).toBeTruthy()
  })
  it.each(['11/26', '12/25', '00/28', '13/28', '1/28', '12/2028', ''])('rejects expired or malformed expiry %s', (value) => expect(validExpiry(value, now)).toBe(false))
  it('accepts the current expiry month and future dates', () => {
    expect(validExpiry('12/26', now)).toBe(true)
    expect(validExpiry('01/27', now)).toBe(true)
  })
  it.each(['', '12', '1234', 'abc'])('rejects invalid CVV %s', (value) => expect(validCvv(value)).toBe(false))
  it('requires cardholder name and three-digit CVV', () => {
    expect(validCvv('123')).toBe(true)
    expect(validateCard({ ...card, name: ' ' }, now).name).toBeTruthy()
  })
  it('requires a predefined bank', () => { expect(validBank('SBI')).toBe(true); expect(validBank('')).toBe(false); expect(validBank('Unknown')).toBe(false) })
  it('enforces COD at the exact boundary', () => { expect(eligibleCod(4999)).toBe(true); expect(eligibleCod(5000)).toBe(false); expect(eligibleCod(0)).toBe(false) })
  it('validates all four methods', () => {
    for (const payment of [{ method: 'upi', upiMode: 'Google Pay' }, { method: 'upi', upiMode: 'PhonePe' }, { method: 'upi', upiMode: 'Paytm' }, { method: 'upi', upiMode: 'manual', upiId: 'demo@upi' }, { method: 'card', card }, { method: 'bank', bank: 'HDFC' }, { method: 'cod' }]) expect(validPayment(payment, 1998, now)).toBe(true)
    for (const payment of [{}, { method: 'bank' }, { method: 'upi' }, { method: 'card' }, { method: 'upi', upiMode: 'manual', upiId: 'invalid' }, { method: 'cod' }]) expect(validPayment(payment, 5000, now)).toBe(false)
  })
  it('uses shared pricing and disallows empty, invalid, duplicate or overstocked items', () => {
    expect(validateCheckout(checkoutFixture).totals).toEqual(calculateBagTotals(checkoutFixture.items))
    expect(validateCheckout(checkoutFixture).valid).toBe(true)
    for (const items of [[], [{ productId: 'missing', size: 5, quantity: 1 }], [...checkoutFixture.items, ...checkoutFixture.items], [{ ...checkoutFixture.items[0], quantity: 999 }]]) expect(validateCheckout({ ...checkoutFixture, items }).valid).toBe(false)
  })
  it('rejects missing address, payment and invalid coupons', () => {
    expect(validateCheckout({ ...checkoutFixture, address: null }).valid).toBe(false)
    expect(validateCheckout({ ...checkoutFixture, payment: {} }).valid).toBe(false)
    expect(validateCheckout({ ...checkoutFixture, couponCode: 'BAD' }).couponValid).toBe(false)
  })
  it('revalidates COD after coupon removal and rejects expired coupons', () => {
    const input = { ...checkoutFixture, items: [{ productId: 'midnight-high', size: 6, quantity: 1 }], payment: { method: 'cod' }, couponCode: 'PREMIUM20' }
    expect(validateCheckout(input, now.getTime()).valid).toBe(true)
    expect(validateCheckout({ ...input, couponCode: null }, now.getTime()).valid).toBe(false)
    expect(validateCheckout(input, Date.parse('2027-04-01')).couponValid).toBe(false)
  })

})
