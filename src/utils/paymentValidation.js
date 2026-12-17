import products from '../data/products.js'
import { banks } from '../data/banks.js'
import { calculateBagTotals } from './pricing.js'
import { findCoupon, validateCoupon } from './coupons.js'

// Deliberately fictional, non-Luhn card numbers. These are local simulator fixtures only.
export const demoCards = { Visa: '4000000000000000', Mastercard: '5500000000000000', RuPay: '6500000000000000' }
export const demoAddress = { id: 'demo-home', name: 'Demo Shopper', mobile: '9000000000', line: '42 Fictional Sneaker Lane, Demo Colony', city: 'Demo City', state: 'Demo State', pin: '560001', type: 'Home' }
export const upiApps = ['Google Pay', 'PhonePe', 'Paytm']
const digits = (value = '') => value.replace(/\D/g, '')
export const formatCardNumber = (value) => digits(value).slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ')
export const formatExpiry = (value) => digits(value).slice(0, 4).replace(/^(\d{2})(\d)/, '$1/$2')
export function detectCardNetwork(number = '') {
  const value = digits(number)
  if (/^4/.test(value)) return 'Visa'
  if (/^5[1-5]/.test(value) || (Number(value.slice(0, 4)) >= 2221 && Number(value.slice(0, 4)) <= 2720)) return 'Mastercard'
  if (/^(60|65|81|82)/.test(value)) return 'RuPay'
  return 'Unknown'
}
export function validateAddress(address = {}) {
  const errors = {}
  for (const key of ['name', 'mobile', 'line', 'city', 'state', 'pin', 'type']) if (!address[key]?.trim()) errors[key] = 'This field is required.'
  if (address.mobile && !/^[6-9]\d{9}$/.test(address.mobile)) errors.mobile = 'Use a 10-digit demo Indian mobile number.'
  if (address.pin && !/^[1-9]\d{5}$/.test(address.pin)) errors.pin = 'Use a six-digit Indian PIN code.'
  if (address.type && !['Home', 'Work'].includes(address.type)) errors.type = 'Choose Home or Work.'
  return errors
}
export const validUpi = (value = '') => /^[a-z\d][a-z\d._-]{1,255}@[a-z][a-z\d]{1,63}$/i.test(value.trim())
export function validExpiry(value = '', now = new Date()) {
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) return false
  const [month, year] = value.split('/').map(Number)
  return year + 2000 > now.getFullYear() || (year + 2000 === now.getFullYear() && month >= now.getMonth() + 1)
}
export const validCvv = (value = '') => /^\d{3}$/.test(value)
export function validateCard(card = {}, now = new Date()) {
  const errors = {}
  if (!/^[\d ]+$/.test(card.number ?? '') || digits(card.number).length !== 16) errors.number = 'Enter a 16-digit demo card number.'
  else if (!Object.values(demoCards).includes(digits(card.number))) errors.number = 'Only the listed fictional demo cards are accepted.'
  if (!validExpiry(card.expiry, now)) errors.expiry = 'Use MM/YY with a current or future expiry month.'
  if (!validCvv(card.cvv)) errors.cvv = 'Use a three-digit demo CVV.'
  if (!card.name?.trim()) errors.name = 'Enter a fictional cardholder name.'
  return errors
}
export const eligibleCod = (payable) => Number.isFinite(payable) && payable > 0 && payable < 5000
export const validBank = (bank) => banks.includes(bank)
export function validPayment(payment = {}, payable, now = new Date()) {
  switch (payment.method) {
    case 'upi': return payment.upiMode === 'manual' ? validUpi(payment.upiId) : upiApps.includes(payment.upiMode)
    case 'card': return !Object.keys(validateCard(payment.card, now)).length
    case 'bank': return validBank(payment.bank)
    case 'cod': return eligibleCod(payable)
    default: return false
  }
}
export function validateCheckout({ items, address, payment, couponCode }, now = Date.now()) {
  const seen = new Set()
  const validItems = items.length > 0 && items.every((item) => {
    const product = products.find((entry) => entry.id === item.productId)
    const key = `${item.productId}-${item.size}`
    if (seen.has(key)) return false
    seen.add(key)
    return product && Number.isInteger(item.size) && Number.isSafeInteger(item.quantity) && item.quantity > 0 && product.stock[item.size] >= item.quantity
  })
  const totals = calculateBagTotals(items, undefined, couponCode, now)
  const couponValid = !couponCode || validateCoupon(findCoupon(couponCode), totals.subtotal, now).eligible
  const valid = validItems && address && !Object.keys(validateAddress(address)).length && couponValid && validPayment(payment, totals.payable, new Date(now))
  return { valid: Boolean(valid), validItems, couponValid, totals }
}
