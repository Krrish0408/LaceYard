# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Phase 6 — checkout and mock payment

Checkout reuses the bag's `calculateBagTotals` and `OrderSummary`. Addresses stay
in component memory and reset when checkout unmounts. The saved address and the
Fill fictional details action contain fictional information; no real personal
information is needed. Required address fields, 10-digit Indian mobile format,
six-digit PIN and Home/Work type are validated inline.

Payment options:

- **UPI:** Google Pay, PhonePe, Paytm, or a manual demo ID such as `demo@upi`.
- **Card:** only these fictional, deliberately non-Luhn simulator fixtures work:
  Visa `4000 0000 0000 0000`, Mastercard `5500 0000 0000 0000`, and RuPay
  `6500 0000 0000 0000`. These are not gateway test cards or real payment cards.
  Each Fill demo button supplies a future expiry, CVV `123`, and `Demo Shopper`.
  Validation requires 16 digits, an allowlisted number, a current/future MM/YY
  expiry, three-digit CVV, and a nonblank fictional cardholder name.
- **Net banking:** select a bank from `src/data/banks.js`; no redirect occurs.
- **COD:** available only when final payable is strictly below ₹5,000. Its action
  says “Place order” and the resulting status is `due_on_delivery`.

Payment fields are held only in React memory: they are never logged, sent over
network, or written to browser storage/history. Switching payment methods clears
previous fields. Only safe method/provider/network/bank metadata enters an order.
The simulator uses a 1.2-second timer with a synchronous duplicate-submission lock.
Unmount cancels the timer. At submission and completion, checkout validates stock,
address, payment, coupon and pricing, rejecting changes during processing.

On completion, `navigate('/order-success', { state: { order } })` hands off a
snapshot at `location.state.order`: unique UUID-based `id`, ISO `createdAt` and
`estimatedDeliveryAt` (five calendar days later), copied item details and variants,
fictional `address`, shared `pricing`, `appliedCoupon`, `finalPayable`, safe
`payment` metadata, and `paymentStatus` (`simulated_paid` or `due_on_delivery`).
The bag remains intact. Phase 7 will consume this state and handle bag clearing;
its final success UI and receipt are intentionally not implemented here.

Verification: `npx vitest run`, `npm run lint`, and `npm run build`.
Browser interaction and responsive visual checks require an available browser;
none was exposed by the computer-use tool during this implementation.

## Phase 7 — order confirmation and completion

`/order-success` now displays the completed snapshot, including purchased pairs,
UK sizes, quantities, unit prices, full pricing breakdown, coupon, order ID,
order time (IST), estimated delivery date, payment method and status. Prepaid
orders explicitly say the payment is simulated; COD shows payment due on delivery.
No confirmation values are read from the mutable shopping bag.

Checkout saves a pending order before navigating. `orderStorage.js` stores a
versioned allowlisted snapshot under `laceyard-pending-order-v1` in sessionStorage.
Restoration checks identity, dates, item fields, price consistency, payment enums
and COD status. Unknown schema versions, malformed data and snapshots older than
seven days are ignored. Stored data excludes address, phone, card credentials and
manual UPI IDs. The module returns independent copies and falls back to memory if
storage throws; the confirmation explains that refresh recovery may then be lost.
This is a frontend demo, not a trusted payment record or server-side verification.

While an order is pending, checkout redirects to its confirmation instead of
allowing a second payment. Router state is consumed and replaced to avoid reviving
completed orders through browser history. Continue Shopping clears the pending
snapshot, dispatches the existing cart CLEAR action (items and coupon), updates the
header through Context, and replaces the route with `/#catalogue`. Direct access
without a valid snapshot shows “No order found” and leaves the bag untouched.

The checkmark uses a 320ms CSS animation with reduced-motion support. The mobile
confirmation reserves space for the existing fixed footer.

Phase 7 verification: **143 tests passed** (all 124 prior tests plus 19 new tests),
ESLint passed, production build passed, and `git diff --check` passed. Browser
journey and visual responsive verification could not run: computer-use reported
no available browsers. No receipt, deployment or GitHub push was added.
