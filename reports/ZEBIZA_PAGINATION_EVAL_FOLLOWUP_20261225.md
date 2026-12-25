# Zebiza pagination evaluation follow-up — 25 December 2026

A1 independent re-test of `zebiza-shop-pagination-20261225`. Nothing in this note was deployed.

## Previous result

The previous run measured that the live shop stops at the first page and prepared an isolated fix on `cursor/zebiza-shop-pagination-20261225-4eca` at `b185f0e`. That candidate sets shop and category listings to follow Store API pages. Home rails stay at 8. Search stays at 24.

## Independent live remeasure

Measured on `https://zebiza.com` at about 14:13 Europe/Copenhagen, 25 December 2026:

- Shop request: `GET /wp-json/wc/store/v1/products?per_page=48`
- Rendered shop: `48 resultater`, 48 unique product links, no next-page control
- Page-2 product `300523` / `ansigtsrens-i-gel-form-rice-joypure-innovagoods-200-ml` was absent
- Hair category request: `GET /wp-json/wc/store/v1/products?per_page=48&category=harpleje`
- Rendered hair category: `48 resultater`, no next-page control
- Live bundle `index-CbTswTMK.js` hash matches the earlier public copy. `perPage:48` is still present. `completeListing` is still absent.

The live catalog moved since the earlier measurement in the same afternoon:

| Source | Earlier 25 Dec | This remeasure |
|---|---|---|
| Store API default listing | 184 | 185 |
| Store API in stock | 184 | 185 |
| Store API out of stock | 39 | 39 |
| WordPress publish | 223 | 224 |
| Hair category Store API total | 79 | 80 |
| Store API `per_page=48` page 2 | 48, first id 300523 | 48, first id 300523 |

185 + 39 = 224. The live shop still stops at 48 after the catalog grew. Holds `300468`, `300748`, `300767`, `300979`, `301233`, `301296` still return Store API 404. `301313` remains published and out of stock.

## Independent isolated re-test

The existing isolated candidate was re-tested. No source change was required.

- `npm run typecheck` and `node scripts/test-shop-pagination.mjs` passed. The contract check now sees Store API total 185.
- Dev preview `http://127.0.0.1:8084/da/shop`: `174 resultater`, Store API pages 1 and 2 of 100, page-2 product `300523` present.
- Dev preview hair category: `70 resultater` from one Store API page of 100 covering the 80-product category.
- Home rails still requested `per_page=8`. Search for `mielle` still requested `per_page=24` and returned 1 result.
- Direct product page for `300523` rendered title, `91 kr.`, and `På lager`.
- Production build succeeded. Built bundle contains `completeListing` and no `perPage:48`.
- Production preview `http://127.0.0.1:8085/da/shop`: `174 resultater` and page-2 product `300523` present.

The recovery candidate still applies the existing beauty filter. On this remeasure, 11 of 185 default Store API products matched that filter, leaving 174. Hair beauty-kept count is 70 of 80.

Generated catalog files written by the local build were restored and were not committed.

## Backup and rollback

Current public assets still match the earlier copies:

| File | SHA-256 |
|---|---|
| `da-index.html` / `shop.html` | `11f2b2a9e0950610c401087ef204e6ffd7abb57c3c5ed2b8451e1b548928cb05` |
| `index-CbTswTMK.js` | `917d6244b30c9c498d78e418d70ce86cc2d97f9f80dba12bd1d184b4700fa493` |
| `postbud-tilmelding.js` | `8c032cc9810a8bebd3c3d4a64c510b730135d36a504b5faa9725239676675d8a` |
| `catart-orient.js` | `cae25b13a812e87243ab9d7b9c9e632e5887927c1d3991917b4c112de0de6f74` |

These remain readable live-asset copies, not a verified origin document-root backup. SSH to `62.66.144.161` was still unavailable.

Rollback note, unchanged: do not deploy from this run. If a later authorized release replaces the live frontend and the shop journey fails, restore the previous apex frontend, including `index-CbTswTMK.js?v=subtotal180`. Do not restore by mass-publishing drafts, changing prices, or touching payment.

## A2

An A2 release is not justified. The isolated candidate passed this independent re-test, but deploy was out of scope, the origin document-root backup is unverified, and the candidate is the recovery frontend rather than a live-bundle patch.
