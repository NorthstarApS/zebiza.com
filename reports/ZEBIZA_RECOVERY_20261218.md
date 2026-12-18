# Zebiza revenue recovery evidence — `zebiza-recovery-20261218`

**Observed:** 2026-12-18 ~22:15–22:20 Europe/Copenhagen  
**Constraint:** No production deploy, no service restarts, no paid order, no price/checkout/DNS changes.  
**Raw funnel JSON:** `reports/zebiza-recovery-20261218-funnel.json`

## Verdict

| Gate | Status | Evidence |
|---|---|---|
| Catalog + cart + shipping | **PASS** | Store API add-item 201; `flat_rate:3` 59 kr selected |
| Payment methods listed | **PASS** | `reepay_checkout`, `reepay_mobilepay` via `zebiza/v1/payment-gateways` |
| Checkout → Frisbii redirect | **PASS** (unpaid) | HTTP 200, `order_id` **301311**, `redirect_url` `https://checkout.frisbii.com/#/cs_…` — **payment not completed** |
| Paid order / GA4 purchase | **NOT VERIFIED** | Policy: do not pay |
| Apex Merchant feed XML | **FAIL** | `https://zebiza.com/merchant-feed.xml` → `text/html` SPA shell |
| Apex crawlable product HTML | **FAIL** | `/da/`, category, product ≈1914 B, empty `#root`, no `<h1>` |
| Recovery SPA on Pages project | **PASS (side channel)** | `https://zebiza-com.pages.dev/merchant-feed.xml` → `application/xml` 413 214 B; `/da/` prerender H1 present |
| Apex = Pages recovery build | **FAIL** | Different JS bundles (see §2) |

**What blocks a completed sale today**

1. **Nothing technical blocks reaching payment** on the live Store API path (as of this probe). The hard `zac_delivery` 400 from Nov 2026 is **gone**.
2. **A paid sale is still unverified** — redirect exists; card/MobilePay not run.
3. **Demand / discovery is broken on apex:** empty SSR shells + HTML soft-404 Merchant feed. Organic and Shopping cannot scale until apex serves the Pages build (or equivalent).

**Probe side effect:** Store API checkout created Woo order **301311** in pending/unpaid state with a Frisbii session. Do **not** pay it from this agent. Ops should cancel/void it in WP if undesired.

---

## 1. Funnel evidence (live Store API)

| Step | HTTP | Detail |
|---|---|---|
| Products | 200 | Sample id `301296` Wella … price minor `14495` DKK |
| Payment gateways | 200 | Betalingskort + MobilePay |
| Cart session | 200 | Nonce + Cart-Token |
| Add item | 201 | `301296` |
| Update customer (DK) | 200 | `flat_rate:3` Fragt 59 kr (`4720`+`1180` tax) selected |
| sync-cart | 200 | `{success:true,count:1}` |
| Checkout `reepay_checkout` | **200** | `order_id=301311`, Frisbii `redirect_url` (~4.1 s) |
| Catalog `X-WP-Total` | — | **153** products (was ~218 in Nov reports) |

`zac_delivery` did **not** appear. Prior RCA (`reports/zac-delivery-root-cause.md`) is historically true but **superseded** for live checkout as of this date.

---

## 2. Apex vs Pages — hosting mismatch (sale discovery)

| Check | Apex `zebiza.com` | Pages `zebiza-com.pages.dev` |
|---|---|---|
| Home/body | ~1914 B empty `#root` | ~10 556 B with prerender H1 |
| H1 | none | `Hudpleje, makeup og parfume — fair priser online` |
| Main JS | `/assets/index-CCeLE1MY.js?v=20261213px2` | `/assets/index-ChIkxB2w.js` |
| Favicon / meta | `storage.googleapis.com/gpt-engineer-file-uploads/…` | recovery branding |
| Extra scripts | `postbud-tilmelding.js` | (Pages build) |
| `/merchant-feed.xml` | HTML shell | RSS Google Merchant XML |
| `/brand/logo.webp` | HTML soft-404 | 404 on this exact path (other `/brand/` refs in HTML) |
| Origin `62.66.144.161` + Host | Same HTML shell as apex | — |

**Conclusion:** Public apex is the **origin nginx SPA** (Dec 13 fingerprint), **not** the Cloudflare Pages recovery project. Repo Worker `workers/zebiza-edge.js` would send non-`/wp-*` to Pages; live responses match origin, so that split is **not** what customers hit now.  
`sitemap.xml` on apex is real XML (**216** `<loc>`). `robots.txt` is coherent and points at that sitemap.

Ahrefs free DR: **9.0** (`public-domain-rating-free`, 2026-12-18). Paid Ahrefs project APIs: insufficient plan. Semrush not used (balance rule).

---

## 3. What blocks revenue (ranked)

| # | Blocker | Blocks | Needs production deploy? |
|---|---|---|---|
| A | Unverified payment | First confirmed DKK revenue | **No** — human Reepay **test** pay on a deliberate order (agent must not pay under this objective) |
| B | Apex ≠ Pages recovery | SSR, Merchant feed, brand assets | **Yes** — Worker/Pages custom domain or origin sync (DNS/checkout/prices untouched if only edge target fixed carefully) |
| C | Merchant feed HTML on apex | Google Shopping / MC ingest | **Yes** for apex URL; **No** for temporary MC feed URL → pages.dev (config only) |
| D | Empty `#root` HTML | Organic indexing of products | **Yes** (serve prerender) |
| E | Catalog shrink 218→153 | Assortment / conversion | **No** — WP catalog ops (not prices) |
| F | Missing GTIN/images (Nov quality gate) | Merchant item approval | **No** — WP product meta (not prices) |
| G | Open PRs not on `main` | Git/ops alignment | **No** for investigation; merge≠required for current unpaid redirect |

---

## 4. Changes possible **without** a production deploy

Safe under this objective (no live price/checkout/DNS edits from the agent):

1. **Cancel/void Woo order 301311** in WP admin (ops cleanup of probe).
2. **Google Merchant Center:** set feed URL temporarily to  
   `https://zebiza-com.pages.dev/merchant-feed.xml`  
   (MC UI only — validates XML exists; not an apex/DNS change).
3. **WP product hygiene:** add GTINs/images for blocked SKUs; hide non-beauty SKUs — **do not** change prices.
4. **Keyword / GSC planning offline** using existing `reports/KEYWORD_TRAFFIC_PLAN.md` (volumes mostly UNKNOWN).
5. **Keep PRs reviewed:** [#1](https://github.com/NorthstarApS/zebiza.com/pull/1), [#2](https://github.com/NorthstarApS/zebiza.com/pull/2) — merge/deploy is a later explicit yes.
6. **Document** that `zac_delivery` is no longer the live checkout stopper (this report).

Explicitly **out of scope / forbidden here:** production deploy, Worker/DNS edits, service restarts, paying Frisbii, ad budget, Dinero, Semrush under-6000, ZAC worker restart, etc.

---

## 5. What requires a later production rollout

- Point apex front-door at the Pages recovery build (re-enable/fix Worker routes **or** publish dist to the origin that CF currently proxies) so:
  - `/merchant-feed.xml` is `application/xml`
  - Product/category HTML includes prerendered H1/JSON-LD
- Align `main` git with whatever is live.
- Only then: Merchant Center primary feed on `https://zebiza.com/merchant-feed.xml`, paid ads, GA4 purchase verification.

---

## 6. Owner checklist (next human yes)

1. Cancel probe order **301311** if not wanted.  
2. Optional: one **testmode** Frisbii payment on a fresh cart — confirm Woo `processing` (agent will not do this under current limits).  
3. Decide feed interim: pages.dev URL in MC vs wait for apex fix.  
4. Schedule edge/origin publish so apex === recovery SPA (separate change window).  
5. Catalog/GTIN pass in WP without price edits.
