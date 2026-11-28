# ShopLedger

## Stack

Node.js (CommonJS), Express 4, and body-parser. Express serves the HTML, CSS, and JavaScript in `public/`. The app persists data in `data/db.json` and renders printable invoices as HTML.

## Module map

- `routes/customers.js` lists customers and recent settlements and records Khata repayments.
- `routes/orders.js` lists, retrieves, places, and cancels orders.
- `routes/products.js` lists and filters products and lists active coupons.
- `routes/reports.js` serves the dashboard, GST reconciliation, cart pricing preview, and key-protected JSON export.
- `lib/coupons.js` normalizes and validates coupon codes and calculates discounts.
- `lib/dates.js` formats dates, normalizes date strings, and derives fiscal years.
- `lib/inventory.js` finds products, checks sellable stock, applies stock and reservation updates, and summarizes inventory.
- `lib/invoice.js` recalculates invoice figures and renders printable HTML.
- `lib/ledger.js` looks up customers, computes Khata balances, and handles charges, reversals, and settlements.
- `lib/orders.js` adds, retrieves, filters, sorts, and cancels order records.
- `lib/pricing.js` computes checkout subtotals, discounts, per-line GST, and totals.
- `lib/reports.js` aggregates dashboard figures and compares stored order figures with invoice calculations.
- `lib/store.js` reads and writes the JSON data file and appends audit entries.
- `lib/tax.js` resolves item GST rates and splits GST into CGST and SGST.

## Commands

- Start from the repo root with `node server.js`.
- Run tests with `node --test`. The `npm test` script is a failing placeholder.

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the modules the ticket is about.
3. Tests must never read or write `data/db.json`. Use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

The printable invoice total and GST breakdown can differ from what the customer was billed. Checkout saves the billed total and GST, while the invoice recalculates them with different rules.

Allowed files for the fix are `lib/invoice.js` and, only if truly needed, `lib/tax.js`.
