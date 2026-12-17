# LACEYARD.

A sneaker storefront built for the Quickeee Software Development Intern assignment.
Twelve fictional sneakers, five connected screens, and a complete local shopping
flow. **Every payment and order is simulated. No money is collected, no payment app
opens, and no delivery is made. Use fictional information only.**

## Run locally

Use Node.js 22.12+ (or 20.19+); verified with Node 24.18.0. From this directory:

```sh
npm ci
npm run dev
```

No API keys, environment variables, accounts or backend are required.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local Vite development server |
| `npm test` | Run the complete Vitest suite once |
| `npm run test:watch` | Watch tests during development |
| `npm run lint` | Check JavaScript/JSX with ESLint |
| `npm run build` | Create the production site in `dist/` |
| `npm run preview` | Serve the production build locally |
| `git diff --check` | Check patch whitespace |

## Features and five-screen flow

1. **Catalogue `/`** — live search, price/discount sorting, category and available-size filters, size dialog, stock-aware add-to-bag, loading and empty states.
2. **Bag `/bag`** — quantity controls, variant changes, removal, shared price breakdown, delivery progress and coupon removal.
3. **Coupons `/coupons`** — five offers grouped by eligibility, manual entry, best-offer recommendation and clear rejection reasons. Applying an offer returns to the bag.
4. **Checkout `/checkout`** — fictional saved/new addresses, four simulated payment methods, exact payable amount, validation, processing and duplicate-click protection.
5. **Confirmation `/order-success`** — immutable order details, simulated payment status, delivery estimate and Continue Shopping, which clears the bag, coupon and pending order.

## Stack and engineering decisions

- **React + JavaScript:** small functional components and hooks keep the flow understandable without additional abstraction.
- **React Router:** five client routes and a shared header/footer; URL search parameters make catalogue search linkable.
- **Context + useReducer:** one source of truth for bag items, stock checks and coupon transitions. No extra state library is needed for this scope.
- **Vite:** development tooling and a static production build.
- **Custom CSS + Lucide React:** consistent typography, borders and accessible icons without a UI framework.
- **Vitest + React server rendering:** pure business-rule tests and component markup checks without adding a DOM-test dependency. These do not replace browser interaction tests.

```text
src/
  components/  bag, checkout, coupons, layout, products, ui
  context/     cart provider, reducer and storage
  data/        products, stock, coupons and demo banks
  hooks/       useCart
  pages/       the five route screens
  utils/       discovery, pricing, payment validation, orders and storage
  App.css      component/responsive styles
  index.css    brand tokens and base accessibility styles
public/images/ local catalogue artwork, banner and provenance notes
docs/QA_AUDIT.md  requirement checklist and remaining manual checks
vercel.json      static build and SPA fallback configuration
```

Tests are colocated with the related code.

## State and persistence

Bag variants and quantities plus the coupon code live under `laceyard-cart-v1` in
localStorage. Restoration drops invalid products/sizes, clamps stock and rechecks
coupon eligibility. Storage exceptions never block an in-memory shopping session.

Checkout holds addresses and payment fields in component memory. It validates on
submission and again after a 1.2-second mock delay; leaving checkout cancels the
timer. A synchronous lock prevents rapid duplicate submissions.

The completed order is sanitized before router handoff and stored under
`laceyard-pending-order-v1` in sessionStorage. Only purchased item data, pricing,
dates, ID and allowlisted payment metadata survive. Address, mobile, card number,
expiry, CVV, cardholder name and manual UPI ID are excluded. Invalid schemas,
inconsistent snapshots and orders older than seven days are rejected. Storage
failure falls back to memory and warns that refresh recovery may be unavailable.

A pending order blocks repeat checkout until Continue Shopping clears it. The
confirmation uses its snapshot, independent of later bag changes. There is no
server, stock reservation, real fulfilment or cross-tab transaction guarantee.

## Pricing and offers

All screens use `calculateBagTotals`; values use Indian rupee formatting.

- Subtotal is selling price × quantity, before coupon discounts.
- Product discount is total MRP minus subtotal.
- Delivery is free above ₹999 (from ₹1,000); otherwise ₹49. An empty bag costs ₹0.
- Delivery eligibility uses the pre-coupon subtotal. Final payable is subtotal minus coupon discount plus delivery.
- Only one coupon applies. Percentage savings are rounded to the nearest rupee and capped. Stock/bag edits, restoration, focus and periodic checks revalidate eligibility.
- COD requires a final payable amount strictly below ₹5,000.

| Code | Discount | Minimum subtotal |
| --- | --- | --- |
| WELCOME200 | ₹200 | ₹999 |
| STYLE15 | 15%, maximum ₹300 | ₹799 |
| FLASH10 | 10%, maximum ₹200 | ₹499 |
| KICKS500 | ₹500 | ₹2,999 |
| PREMIUM20 | 20%, maximum ₹1,000 | ₹4,999 |

Offers expire at the end of 31 March 2027 in IST. The best offer maximizes current
savings; catalogue order breaks ties. Expired offers remain visible as unavailable.

## Demo payment instructions

Select the saved fictional address or use **Fill fictional details** when adding
an address. Never enter real personal or financial details.

| Method | Demo inputs |
| --- | --- |
| UPI | Select Google Pay, PhonePe or Paytm; alternatively enter `demo@upi` |
| Visa | `4000 0000 0000 0000` |
| Mastercard | `5500 0000 0000 0000` |
| RuPay | `6500 0000 0000 0000` |
| Card fields | Current/future `MM/YY`, three-digit demo CVV `123`, name `Demo Shopper` |
| Net banking | Choose a popular bank or an entry from the full predefined demo list |
| COD | Use a bag with final payable below ₹5,000; select **Place order** |

Card numbers above are deliberately fictional, non-Luhn local simulator fixtures,
not published gateway test cards. Only those three numbers are accepted. The
**Fill … demo** buttons supply all fields with a future expiry automatically.
Prepaid confirmation says **Mock Payment Successful**; COD says **Payment Due on
Delivery**. Inputs are never transmitted or logged.

## Design direction and trade-offs

The storefront uses warm bone backgrounds, carbon typography, burnt-orange actions,
straight borders and generous spacing. Large editorial headlines and consistent
side-profile sneaker artwork give it a distinct retail identity. Checkout keeps
the same controls and quiet borders, with a fixed mobile action above the footer.
Motion is limited to short transitions and a 320ms success checkmark; reduced-motion
preferences are respected.

The local catalogue makes evaluation deterministic and avoids network failures.
Native dialog and form controls reduce custom interaction code. Pending orders
are tab-scoped, not an order-history system. Generated imagery supports a coherent
fictional brand but differs from the free-photo/mock-API sources suggested by the
assignment; reviewer acceptance of that choice remains unverified.

See [asset documentation](public/images/ASSETS.md) for recorded provenance, prompts
and dimensions. The images are not photographs of products available for purchase.

## QA and limitations

Phase 8: **151 tests pass**, ESLint passes, production build succeeds, and
`git diff --check` passes. All 143 pre-audit test cases remain, with one flaky
substring assertion corrected. The [audit checklist](docs/QA_AUDIT.md) records
source evidence and outstanding work.

No browser was exposed by the computer-use tool. The full interactive journey,
keyboard/screen-reader behavior, and layouts at 360, 390, 768, 1024 and 1440px
remain **unverified**. Source review and static markup tests are not visual proof.
If browser storage is disabled, refresh persistence cannot be guaranteed. There
are no receipts, wishlist, saved cards, payment-failure simulator or backend.

With more time: browser-driven journey tests, real-device keyboard and accessibility
review, responsive image variants, and submission screenshots/video. These take
priority over new shopping features.

## Vercel readiness (not deployed)

Use this `laceyard` directory as the Vercel project root; choose Vite, build with
`npm run build`, and publish `dist`. No environment variables are needed.
`vercel.json` includes the SPA fallback from the
[Vercel Vite documentation](https://vercel.com/docs/frameworks/frontend/vite), so
internal routes resolve to `index.html`. Hosting behavior still needs verification
on an authorized preview deployment.

Before submission: verify direct refreshes on all five routes and asset delivery,
record the 1–2 minute journey video, capture all five screens on mobile and desktop,
and supply the public repository and live URL. No deployment or GitHub push was
performed during this audit.
