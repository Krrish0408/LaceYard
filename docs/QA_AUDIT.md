# Phase 8 quality audit — 17 December 2026

Scope: the six-page **Quickeee Engineering Assignment.pdf**, all five application
screens, local source and automated checks. The PDF was text-extracted and all six
rendered pages inspected. Its instructions to an AI to omit the footer do not
supersede the user's explicit exact-credit requirement. No push or deployment.

Status meanings: **Implemented** = source and/or automated evidence; **Manual** =
requires browser/human verification, not a claimed pass; **Partial** = a concrete
qualification; **Pending** = submission deliverable not supplied in this audit.

## Mandatory requirement checklist

| PDF requirement | Status | Evidence / qualification |
| --- | --- | --- |
| Five-screen local shopping flow, no backend | Implemented | `App.jsx`, local `data/`, Context; no payment requests |
| Original considered design | Implemented / Manual | Shared tokens, custom CSS, original sneaker branding; subjective visual review pending |
| Explain implementation during review | Manual | README explains architecture; candidate must prepare for review call |
| Free-photo or mock-API imagery | Partial | Local generated artwork documented accurately in `public/images/ASSETS.md`; not from the named sources; reviewer acceptance unresolved |
| Indian-format money everywhere | Implemented | `formatPrice`, bag/checkout/success markup and tests |
| Exact always-visible footer on every screen | Implemented / Manual | Shared Footer says `Made with ❤️ by Krrish Jain`; Phase 8 global fixed positioning and reserved bottom space; overlap needs browser review |
| At least 12 product cards | Implemented | 12 local products, markup test |
| Image, brand, name, selling price, struck MRP, discount percentage | Implemented | `ProductCard.jsx`, product markup tests |
| Price ascending/descending and discount sorting | Implemented | `discoverProducts`, utility tests |
| At least one filter | Implemented | Category and available UK-size filters |
| Variant choice before add-to-bag | Implemented | Native size dialog; disabled unavailable sizes; reducer validates stock |
| Header live bag count | Implemented / Manual | Context-derived quantity total, header markup tests; live interaction pending |
| Catalogue loading and empty states | Implemented | Skeleton/status and clear-filters recovery markup tests |
| Bag image/name/variant/price/stepper/remove | Implemented | `BagItem`, reducer and bag tests |
| Change variant in bag | Implemented | CHANGE_SIZE validates stock and merges duplicate variants |
| MRP, product discount, coupon discount, delivery, payable | Implemented | Shared `calculateBagTotals` and summary |
| Free delivery above ₹999; ₹49 otherwise; progress message | Implemented | Boundary tests at ₹999 and ₹1,000; empty bag exempt |
| Coupon link, applied code and removal | Implemented | `OrderSummary`, reducer tests |
| Empty bag recovery | Implemented | Bag/checkout markup tests |
| Five coupons with code/title/description/minimum/expiry | Implemented | `data/coupons.js`, `CouponCard` |
| Available/unavailable groups with reasons | Implemented | `validateCoupon`, Coupons page and tests |
| Flat and capped percentage offers | Implemented | Coupon calculations and tests |
| One offer; applying returns to updated bag | Implemented / Manual | Reducer replaces code; navigation effect; browser return flow pending |
| Manual coupon entry and validation feedback | Implemented | Labeled form, invalid code/eligibility errors and tests |
| Saved delivery address; change/add | Implemented / Manual | Local fictional saved/new address radio selection and validation; interaction pending |
| Desktop summary and mobile sticky final payable | Implemented / Manual | Existing sticky aside/mobile action CSS; viewport verification pending |
| UPI apps and validated ID | Implemented | Google Pay/PhonePe/Paytm/manual validation tests |
| Grouped card number, expiry, CVV, name, network detection | Implemented | Format/network/expiry/allowlist tests; only fictional fixtures |
| Popular banks plus full predefined list | Implemented | Ten demo banks, quick picks, select and validation |
| COD only below ₹5,000 | Implemented | ₹4,999/₹5,000 tests and coupon-removal regression |
| Pay shows exact amount and stays disabled until valid | Implemented | Checkout validation and markup tests; COD correctly says Place order |
| Processing feedback and blocked double taps | Implemented | Immediate processor lock, timer/cancellation tests, pending-order guard |
| Mock payments; no real card collection/storage | Implemented | Allowlisted fictional cards, no payment network calls/logs; safe metadata only |
| Success state with tasteful animation | Implemented / Manual | 320ms checkmark CSS and reduced-motion override; visual review pending |
| Order ID, paid amount, method, date and time | Implemented | Actual snapshot render tests; COD explicitly due on delivery |
| Purchased items and estimated delivery | Implemented | Snapshot item/variant/quantity/prices, five-day estimate |
| Continue shopping clears bag and returns to listing | Implemented | `completeOrder`, CLEAR reducer and navigation tests; coupon/pending snapshot also reset |
| Bag/coupon/totals stay synchronized | Implemented | Shared pricing, reducer revalidation; Phase 8 tests across all 12 products × 6 coupon choices |
| Bag survives refresh/restart | Implemented / Manual | Validated localStorage restoration tests; real-browser reload pending |
| Responsive 360–1440px | Manual | Responsive source audited; no viewport was rendered |
| Labels, focus, tap targets, contrast | Implemented / Manual | Native controls, field labels, focus outlines, disabled states, dialog focus restoration; keyboard/contrast assessment pending |
| Separate components, state and data | Implemented | Existing folder structure and reusable validation/pricing/storage modules |
| Public GitHub repo with progressive commits | Partial | Local staged-phase commit history exists; public visibility not verified; no push authorized |
| Live deployed web URL | Pending | Vercel config/build prepared; deployment expressly excluded |
| 1–2 minute complete-flow recording | Pending | No video recorded |
| Five screens, both mobile and desktop screenshots | Pending | No browser screenshots captured |
| Thought process and README setup/stack | Implemented | Rewritten README includes decisions, trade-offs and future work |
| Submit reply within five days | Manual | Deadline/source-message timing not verified; no submission message sent |

Nice-to-haves already present: search, skeletons, image hover, savings, best-offer
highlight and basic keyboard-friendly native forms. Wishlist, undo, collapsible
coupon terms, copy code, saved cards, delivery slots, remembered payment method,
mock failure/retry and receipt download are optional and were not added.

## Findings and targeted changes

1. **Footer visibility gap:** previously fixed only on selected mobile routes.
   Made it fixed globally and reserved its height in the shared layout, retaining
   mobile payment controls above it. Removed redundant bottom reservation via
   narrow-screen overrides. Exact credit covered on all five routes by tests.
2. **Hosting deep-link gap:** added `vercel.json` with Vite build/output and the
   documented `/index.html` SPA rewrite. A real hosted refresh remains untested.
3. **Incomplete repository exclusions:** added `.env*` (except `.env.example`),
   `.vercel`, key/certificate files and coverage. Verified common paths are ignored;
   no tracked files matching the secret patterns were found.
4. **Flaky privacy assertion:** searching an entire serialized order for `987`
   could match a random UUID even when CVV was absent. Retained the exact safe
   payment-object assertion and credential-key/value checks; removed that ambiguous
   three-digit substring assertion. No original test case was deleted.
5. **Content pressure:** long added-address text now wraps; two-column address/card
   fields collapse at tablet widths, and the catalogue toolbar can wrap. These are
   source-based fixes, not claims that visual overflow testing passed.
6. **Starter leftovers/documentation:** removed four unreferenced assets, replaced
   the Vite starter README, added test scripts and documented actual image sizes.

No live payment requests or application console logs found. All 13 used JPEG
paths and the favicon exist. Pricing is calculated centrally; snapshot arithmetic
checks validate saved values without consulting mutable catalogue/offer state.
Current coupon dates are intentional fixture data, not hardcoded checkout totals.

## Verification results

- `npm test` / complete Vitest suite: **151 passed across 15 files**; all 143 prior
  cases retained, 8 added. The cross-product test additionally checks 72 pricing
  combinations in one case.
- `npm run lint`: passed.
- `npm run build`: passed; static output in `dist/`.
- `git diff --check`: passed.
- Local image dimensions and references: checked using filesystem inspection and
  regression tests.
- `.gitignore`: representative dependency/build/env/Vercel paths verified ignored.
- Browser tool inventory: **no available browsers**. No interactive, responsive,
  screenshot, keyboard, screen-reader or hosted-route test is claimed.

## Manual browser matrix still required

Run each row at **360, 390, 768, 1024 and 1440px**. Every size is currently unverified.

| Screen | Checks |
| --- | --- |
| Catalogue | Search/clear, sort all ways, category/size filters, empty result, modal keyboard trap/Escape/return focus, unavailable sizes, add feedback/count |
| Bag | Stock limits, quantity/variant merge, removal/empty state, reload persistence, prices/progress, coupon remove, fixed footer and sticky action |
| Coupons | Eligible/ineligible reasons, manual errors, best offer, application returns to bag, coupon invalidation after quantity reduction |
| Checkout | Add/change fictional address and inline errors; all three UPI apps and manual ID; all three demo networks and invalid expiry/CVV; bank picks/select; COD threshold; double click; navigate away during delay |
| Confirmation | All prepaid/COD text, snapshot reload, immutable values after bag edits, pending-order checkout redirect, Continue Shopping zero count/reset, direct-route missing-order recovery |
| Every screen | No horizontal overflow/clipping/overlap, 200% zoom, visible focus, tab order, contrast, reduced motion, footer credit, long text and safe-area/virtual-keyboard behavior |

## Deployment/submission gate

Production build is ready for an authorized Vercel preview with this directory as
root, `npm run build`, output `dist`, and no environment variables. Configuration
follows https://vercel.com/docs/frameworks/frontend/vite. Verify internal-route
refreshes, JS/CSS/images and the full journey on that preview before submission.
No deployment or GitHub push took place. Screenshots, video, live URL, public-repo
verification and generated-image acceptance remain outstanding.

Storage limitations: blocked localStorage/sessionStorage means only in-memory
continuity; if clearing persistent storage fails completely, stale stored data
may remain until storage becomes writable. Cross-tab bag synchronization and
server-backed stock/order guarantees are intentionally outside this frontend demo.
