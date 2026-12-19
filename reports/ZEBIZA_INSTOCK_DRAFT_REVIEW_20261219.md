# Zebiza — kladder på lager (`zebiza-instock-review-20261219`)

**Observed:** 2026-12-19 ~10:30–11:15 Europe/Copenhagen  
**Scope:** Only unpublished products; publish nothing; do not change price, stock, checkout, or DNS; do not start nightly sync.  
**Evidence JSON:** `reports/zebiza-instock-review-20261219.json`

## Verdict

Current **in-stock drafts cannot be confirmed** from public APIs. WooCommerce hides unpublished products (`wc/v3` 401, Store API 404). `post_status` (draft vs private vs pending) and `_stock_status` require WP admin or host DB.

What **is** evidenced:

| Fact | Evidence |
|---|---|
| Shop already sells published goods | Store API **183** in-stock; published WP products **215** (= 183 in-stock + **32** OOS) |
| Unpublished products exist | `GET /wp-json/wp/v2/product/{id}` → **401** `rest_forbidden` while Store API → **404** |
| At least **336** unpublished product IDs | Scan of bands `247100–249199` and `300200–301399` (not a full ID census) |
| **14** of those have historical in-stock evidence | Nov 2026 quality (`inStock: true`) and/or live Store API on 2026-12-18 |
| Quality BLOCKED is **not** the unpublish rule | 12/13 Nov BLOCKED SKUs are still **published** |
| This agent published nothing | No WP writes, no sync start, no price/stock/checkout/DNS edits |

**Why they are unpublished:** not readable without auth. Public data only shows they are **not published now**. It does **not** show the hold reason (manual draft, ZAC/MAMI content gate, sync, OOS unpublish, etc.).

---

## 1. Method (read-only)

1. Public Store API / `wp/v2/product` list → only `publish`.
2. `wc/v3/products?status=draft` → 401 without credentials.
3. Discriminator calibrated on live IDs:
   - published product → WP 200 + Store 200
   - missing / order / wrong type → WP 404
   - unpublished **product** → WP **401** + Store **404** (example `301296`, `247129`)
4. Names from Nov `product-quality.json` and stale Pages merchant feed. Feed `in_stock` is **not** current Woo stock (feed still lists unpublished IDs).

WP application password / SSH were not available in this agent environment. Nightly sync was not started.

---

## 2. Live catalog context (not drafts)

| Surface | Count |
|---|---|
| `wp/v2/product` published | 215 |
| Store API default / `stock_status=instock` | 183 |
| Store API `outofstock` | 32 |
| New published during probe | `301312` Hættetrøje til Børn Champion (publish + Store 200) |

OOS published products are **out of scope** (user asked only drafts on stock).

---

## 3. Unpublished products with historical in-stock evidence

These were **in stock while published**. Current stock is **UNKNOWN**.

| ID | Name | SKU | Last in-stock evidence | Nov gate | Live now |
|---|---|---|---|---|---|
| 247129 | Bourjois Rouge Little Round | S0557104 | Nov quality inStock | PASS | WP 401 / Store 404 |
| 247281 | Paese neglelak | S0555397 | Nov inStock | PASS | unpublished |
| 247756 | Revlon make-up pung | S0559771 | Nov inStock | PASS | unpublished |
| 248267 | Rimmel Jelly Toppers | S0568380 | Nov inStock | PASS | unpublished |
| 248663 | Max Factor øjenbrynsblyant | S0572703 | Nov inStock | PASS | unpublished |
| 248974 | Sort hårbørste | S3605296 | Nov inStock | PASS | unpublished |
| 249071 | GOSH foundation | S0574209 | Nov inStock | PASS | unpublished |
| 249184 | Shiseido læbeblyant | S0576962 | Nov inStock | PASS | unpublished |
| 300468 | Fama Fabre Curler | V3401659 | Nov inStock | PASS | unpublished |
| 300748 | Trussardi skægolie | S05127438 | Nov inStock | PASS | unpublished |
| 300767 | Moos Passion toilettaske | S4312011 | Nov inStock | PASS | unpublished |
| 300979 | CBD behandling trætte ben | V0103985 | Nov inStock | PASS (mangler GTIN) | unpublished |
| 301233 | Cartier Déclaration Parfum | M0125955 | Nov inStock; Store sample 2026-12-18 | BLOCKED (billede+GTIN) | unpublished |
| 301296 | Wella Permanent hårfarve i creme | — | **Live Store API in-stock 2026-12-18** (checkout probe) | not in Nov file | unpublished 2026-12-19 |

`301296` is the strongest recency signal: published and purchasable yesterday, unpublished today.

---

## 4. Other unpublished IDs (stock unknown)

Recent band `300200–301399` unpublished IDs:

`300268, 300272, 300277, 300403, 300426, 300468, 300470, 300748, 300761, 300767, 300931, 300979, 301233, 301296`

Older band scan found **327** unpublished IDs in `247100–249199` plus the Nov-gone set. **323** unpublished IDs in the union have **no public name**. They may be never-published import drafts or later unpublishes. Without stock they are **not** classified as “kladde på lager”.

Full ID list: `reports/zebiza-instock-review-20261219.json`.

---

## 5. Why they are not published — what can and cannot be said

| Hypothesis | Result |
|---|---|
| Still published but hidden from Store list | **FAIL** — Store GET by ID is 404; WP GET is 401 |
| Quality BLOCKED auto-unpublishes | **FAIL** — 12 BLOCKED SKUs remain published; only Cartier among them is unpublished |
| Missing Rank Math title (ZAC queue) | **UNKNOWN** for drafts; published `301278` still has empty Rank Math meta |
| Went out of stock, then drafted | **UNKNOWN** — current `_stock_status` not public |
| MAMI / ZAC content hold | **UNKNOWN** — `zac/v1/status` 401; no draft meta exposed |
| Manual unpublish in WP admin | **UNKNOWN** |

Public ZAC README describes AI content queue for products missing Rank Math title. That does not prove these IDs are drafts waiting on content.

**Honest answer to “hvorfor de ikke er udgivet”:** they are unpublished (401/404). The **reason and current stock** sit in WordPress (`post_status`, `_stock`, `_stock_status`, ZAC/MAMI meta, last modified). This environment cannot read those fields.

---

## 6. What was not done

- No product published
- No price, stock, checkout, or DNS change
- Nightly sync not started
- No production deploy / service restart
- No order placed or paid

## 7. Read-only unblock (human / later yes)

On WP admin or host, **read only**:

```text
Produkter → Kladder, filter Lager = På lager
# or
wp post list --post_type=product --post_status=draft --fields=ID,post_title
wp post meta get <ID> _stock_status
wp post meta get <ID> _stock
```

Then record per in-stock draft: status, stock, last modified, ZAC/MAMI meta. Still do not publish until a later explicit yes.
