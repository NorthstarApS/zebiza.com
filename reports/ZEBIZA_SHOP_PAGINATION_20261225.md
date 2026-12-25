# Zebiza shop pagination — 25 December 2026

A1 diagnosis and isolated fix only. Nothing in this note was deployed.

## Cause

The live shop stops at the first page because the frontend requests one Store API page of 48 products and never asks for the next page.

Measured on `https://zebiza.com` at about 14:00 Europe/Copenhagen, 25 December 2026:

- Shop request: `GET /wp-json/wc/store/v1/products?per_page=48`
- Rendered shop: `48 resultater`, 48 unique product links, no `Næste` or `Vis flere`
- Page-2 product `300523` / `ansigtsrens-i-gel-form-rice-joypure-innovagoods-200-ml` was absent
- Hair category request: `GET /wp-json/wc/store/v1/products?per_page=48&category=harpleje`
- Rendered hair category: `48 resultater`, no next-page control
- Live bundle `index-CbTswTMK.js`: `perPage:48` once, `completeListing` absent, `ZN` fetches one `/products?` page

The catalog itself is not exhausted:

| Source | Count |
|---|---|
| Store API default listing `X-WP-Total` | 184 |
| Store API `stock_status=instock` | 184 |
| Store API `stock_status=outofstock` | 39 |
| WordPress `product` publish `X-WP-Total` | 223 |
| Store API `per_page=48` page 2 | 48 products, 4 total pages |
| Hair category Store API total | 79; page 2 returns 31 |

184 + 39 = 223. Holds `300468`, `300748`, `300767`, `300979`, `301233`, `301296` still return Store API 404. `301313` remains published and out of stock.

Search and direct product URLs are separate paths and can still open later products.

## Isolated fix

Branch `cursor/zebiza-shop-pagination-20261225-4eca`, based on recovery commit `bfd38bf`.

- Shop and category listings set `completeListing: true` instead of `perPage: 48`.
- `getProducts` follows Store API pages of 100, up to 20 pages, until the matching total is exhausted.
- Home rails stay at 8. Search stays at 24.

The recovery candidate still applies the existing beauty filter, so an isolated shop count can be lower than 184. On this date, 11 of the 184 default Store API products matched that filter.

Isolated preview on `http://127.0.0.1:8084`, before deploy:

- Unfixed recovery shop showed `38 resultater` after the first page of 48 and the beauty filter.
- Fixed shop showed `173 resultater`, requested Store API pages 1 and 2 of 100, and included page-2 product `300523`.
- Fixed hair category showed `69 resultater` from one Store API page of 100 covering the 79-product category.
- Home rails still requested `per_page=8`. Search for `mielle` still requested `per_page=24` and returned 1 result.
- Direct product page for `300523` rendered title and price.

`npm run typecheck`, `eslint` on the changed files, and `node scripts/test-shop-pagination.mjs` passed.

This candidate is not the live bundle. Publishing it later would replace the live frontend, including other recovery differences. Brand pages still fetch only the first 100 products and were left outside this shop fix.

## Local backup copies

Readable live-asset copies, not a verified origin document-root backup. SSH to `62.66.144.161` was not available for this run.

Directory: `/tmp/zebiza-shop-page-20261225/live-backup/`

| File | SHA-256 |
|---|---|
| `da-index.html` | `11f2b2a9e0950610c401087ef204e6ffd7abb57c3c5ed2b8451e1b548928cb05` |
| `shop.html` | `11f2b2a9e0950610c401087ef204e6ffd7abb57c3c5ed2b8451e1b548928cb05` |
| `index-CbTswTMK.js` | `917d6244b30c9c498d78e418d70ce86cc2d97f9f80dba12bd1d184b4700fa493` |
| `postbud-tilmelding.js` | `8c032cc9810a8bebd3c3d4a64c510b730135d36a504b5faa9725239676675d8a` |
| `catart-orient.js` | `cae25b13a812e87243ab9d7b9c9e632e5887927c1d3991917b4c112de0de6f74` |

## Rollback note

Do not deploy from this run.

If a later authorized release replaces the live frontend and the shop journey fails:

1. Restore the previous apex `dist` / document-root backup, including `index-CbTswTMK.js?v=subtotal180`, `postbud-tilmelding.js`, and `catart-orient.js`.
2. Confirm `https://zebiza.com/da/shop` again serves that bundle and the previous first-page listing.
3. Do not restore by mass-publishing drafts, changing prices, or touching payment.

A rollback file from the origin document root is still required before any A2 release. The copies above only prove what the public URLs served.

## A2

An A2 release is not justified in this run. Deploy was out of scope, the origin document-root backup is unverified, and the isolated candidate is not a live-bundle patch.
