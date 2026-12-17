// Offers expire at the end of 31 March 2027 in India (IST).
const expiresAt = '2027-03-31T23:59:59.999+05:30'

export default [
  { id: 'welcome-200', code: 'WELCOME200', title: 'A welcome worth wearing.', description: 'Take ₹200 off your next pair.', type: 'flat', value: 200, maxDiscount: null, minimumOrder: 999, expiresAt },
  { id: 'style-15', code: 'STYLE15', title: 'More style. Less spend.', description: 'Get 15% off, up to ₹300.', type: 'percentage', value: 15, maxDiscount: 300, minimumOrder: 799, expiresAt },
  { id: 'flash-10', code: 'FLASH10', title: 'A little extra off.', description: 'Get 10% off, up to ₹200.', type: 'percentage', value: 10, maxDiscount: 200, minimumOrder: 499, expiresAt },
  { id: 'kicks-500', code: 'KICKS500', title: 'Big plans. Better kicks.', description: 'Save ₹500 on your bag.', type: 'flat', value: 500, maxDiscount: null, minimumOrder: 2999, expiresAt },
  { id: 'premium-20', code: 'PREMIUM20', title: 'Step up your rotation.', description: 'Get 20% off, up to ₹1,000.', type: 'percentage', value: 20, maxDiscount: 1000, minimumOrder: 4999, expiresAt },
]
