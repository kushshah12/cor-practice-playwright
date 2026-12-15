# CORLabs practice site: Playwright suite

An end-to-end Playwright suite of 230 tests for the free automation practice site at
[corlabs.dev/practice](https://corlabs.dev/practice). The site has a fake shop (Kestrel Goods), its back office,
and 18 pages of elements that are hard to automate. Use this suite to learn Playwright, as a reference for
locators, or as a real target when you benchmark test tooling.

Nothing is for sale and no payment is taken. All accounts and data are fake and reset when the page reloads.

## Run it

```bash
npm ci
npx playwright install chromium
npm test                 # headless, against https://corlabs.dev
npm run test:ui          # Playwright UI mode
npm run report           # open the last HTML report
```

Run one area: `npx playwright test tests/shop` or `npx playwright test -g "coupon"`.

## What's covered

| File | Tests | What it exercises |
|---|---|---|
| `tests/smoke.spec.ts` | 33 | Every practice route loads and renders its heading |
| `tests/shop/catalog.spec.ts` | 19 | Filtering by name and category, sorting, price slider (a div track), search combobox, add to cart |
| `tests/shop/product.spec.ts` | 12 | Quantity select, tabs, a button nested two shadow roots deep, new tab |
| `tests/shop/cart.spec.ts` | 10 | Quantities, removing lines, a coupon input inside a shadow root, totals |
| `tests/shop/account.spec.ts` | 10 | Sign-in validation and errors, sign out, signed-out screens |
| `tests/shop/checkout.spec.ts` | 11 | Address validation, a card form in an iframe, shipping, end-to-end order placement |
| `tests/admin/admin.spec.ts` | 31 | Admin sign-in, sortable and editable tables, pagination, confirm modals, right-click menus, native confirm dialogs, nested iframes, lazy lists |
| `tests/elements/structure.spec.ts` | 22 | Shadow DOM, iframes, native and custom dropdowns, form controls |
| `tests/elements/interaction.spec.ts` | 21 | Modals, toasts, tooltips, native alert/confirm/prompt, hover menus, drag and drop, pop-up windows |
| `tests/elements/data.spec.ts` | 19 | Waits and spinners, web tables, virtualized lists (1,000 rows), XPath |
| `tests/elements/hard-cases.spec.ts` | 23 | Hidden and covered elements, SVG and canvas, broken links and downloads, generated ids, localized text, A/B variants |
| `tests/releases.spec.ts` | 12 | Release v2: generated classes change, lists reverse, copy rewords; good locators still pass |
| `tests/hub.spec.ts` | 6 | Practice navigation and canonical URLs |
| `tests/analytics.spec.ts` | 1 | Checks that the suite sends no analytics |

## Conventions worth copying

- **Locators:** test id, then role with accessible name, then label. CSS and XPath are used only where the
  page has nothing better, and those places are commented.
- **State lives in memory.** The shop keeps the cart, session and orders in memory, so `page.goto` resets
  them. Each flow uses `goto` once and then moves by clicking links, as a user would (see `tests/helpers.ts`).
- **Every element has a fragile twin.** The practice pages show each element twice: a well-built version and
  a fragile one. Most tests target the well-built one. A few tests use the fragile one on purpose, such as the
  price slider and "Buy now". These show what testing a badly built element involves.
- **Releases.** Add `?release=2` to any URL to get "the next deploy", where classes, ids, order and copy all
  change. `tests/releases.spec.ts` shows which locators survive it.
- **No analytics.** `tests/fixtures.ts` blocks analytics requests, so test runs don't count as visits.

## Point it somewhere else

```bash
PRACTICE_URL=http://localhost:4173 npm test
```

## Find locators faster

The locators here were written by hand. [COR Lens](https://corlabs.dev/extension), a free Chrome extension,
scores the locators for any element on these pages and shows the code for Playwright, Cypress or Selenium.

## License

MIT
