# Unpublished note: remaining live Zebiza guest defects

**Objective:** `zebiza-guest-defects-note-20261219`  
**Observed:** 2026-12-19 12:53–12:57 Europe/Copenhagen  
**Status:** Unpublished note only. Not deployed. Not published to the live shop.  
**Method:** Live guest observation of `https://zebiza.com` in a browser after JavaScript render, plus read-only HTTP checks of the same public pages. No cart checkout, no payment, no draft publish, no price/stock/checkout/DNS change.

This note lists remaining guest defects that are outside two excluded topics:

- the `shipping_unknown` cause
- PR #7 and the out-of-stock slug lookup

Those excluded items were not re-investigated here. Live deploy of PR #7 still needs owner yes.

## What a guest can still buy

An in-stock product page works. `https://zebiza.com/da/produkt/dameparfume-hollister-festival-nite-edp-100-ml` rendered Hollister Festival Nite, **På lager**, **180 kr.**, with **Læg i kurv** and **Køb nu**. Search for `hollister` returned that product. The empty cart page says the cart is empty. Legacy `/product/dameparfume-hollister-festival-nite-edp-100-ml` redirected to the Danish product URL.

## Remaining guest defects

### 1. Shop and category lists stop at 48 products

Live Store API `GET /wp-json/wc/store/v1/products` returned **183** in-stock products (`X-WP-Total: 183`).

Guest pages showed a hard cap and no next-page control after scrolling to the footer:

| Guest URL | Visible count | Store count |
|---|---|---|
| `/da/shop` | 48 resultater | 183 in stock |
| `/da/nyheder` | 48 resultater | same capped list pattern |
| `/da/kategori/hudpleje-ansigt` | 48 resultater | category `hudpleje-ansigt` count 59 |
| `/da/kategori/harpleje` | 48 resultater | category `harpleje` count 80 |

A guest cannot browse the rest of the assortment from those listing pages. Search and direct product URLs remain the other paths.

### 2. Primary nav **Tilbud** is empty

`/da/tilbud` is in the header and rendered **0 resultater** and **Ingen resultater fundet**. The same Store API in-stock list had **0** products with `on_sale: true`. The offers entry is a dead end for a guest.

### 3. Footer collection labels land on a different page

Footer links under SHOPPING do not keep the label the guest clicked:

| Clicked path | Landed on | Guest heading |
|---|---|---|
| `/da/livsstil` | `/da/kategori/bad-saebe` | Bad og sæbe, 1 resultater |
| `/da/gaver` | `/da/kategori/parfume-dufte` | Parfume, 1 resultater |
| `/da/saeson` | `/da/kategori/harpleje` | Hårpleje, 48 resultater |
| `/da/hjem` | `/da/kategori/beauty-tools` | Beauty tools, 7 resultater |
| `/da/personlig-pleje` | `/da/kategori/hudpleje-ansigt` | Hudpleje, 48 resultater |
| `/da/populaert` | `/da/shop` | Shop, 48 resultater |

`/da/beauty` landed on Makeup with 11 results, which matches the Makeup label more closely than the others.

### 4. Contact and cookie pages show raw page-builder shortcodes

`/da/kontakt` and `/da/cookiepolitik` render Visual Composer tags as visible text, including `[vc_row ...]`, `[vc_column ...]`, and `[/vc_column_text]`.

The contact page still has a form (`your-name`, `your-email`, `order-number`, `help-topic`, `your-message`), but the surrounding copy is broken. The page also shows both `customer@zebiza.com` and `kundeservice@zebiza.com`.

`/da/om-zebiza`, `/da/handelsbetingelser`, `/da/privatlivspolitik`, and `/da/levering-og-returnering` rendered readable text without those shortcodes.

### 5. Search works, but the document title says the page was not found

`/da/soeg?q=hollister` showed the Hollister result and **1 resultater**, while `document.title` was **Siden blev ikke fundet · Zebiza.com**. The same 404 title appeared for an empty search and for searches that returned products.

The result count uses plural grammar for one hit: **1 resultater**. The same wording appeared on Bad og sæbe and Parfume.

### 6. Brand pages are missing

The homepage headline says **kendte brands**. `/da/brands` and `/da/brand/hollister` both rendered the guest 404, **Siden blev ikke fundet**. The live sitemap had no `/brand` URLs.

### 7. Non-beauty products are searchable and labelled as hair care

Guest search returned products that do not belong in a beauty shopfront:

- `gasmaske` → **6800 Helhedsansigtsgasmaske med filter – kemisk beskyttelse**, labelled **HÅRPLEJE**, 271 kr.
- `elastikbånd` → **3.000 gennemsigtige elastikbånd til hverdag og kontor**, labelled **HÅRPLEJE**
- `tandbørste` → 3 results, including a toothbrush head labelled **PLEJE TIL MÆND**

Store categories for the gas mask and the elastic bands are `Hårpleje`.

### 8. English storefront stays mixed

`/da/` is Danish. `/en/` switches some chrome to English, and these parts stay Danish:

- document title `Hudpleje, makeup og hårpleje | Zebiza.com`
- nav item **Bad og sæbe**
- product names and category labels on cards
- newsletter block **Nye fund, tilbud og tips**
- cookie banner **Vi respekterer dit privatliv**

The English hero also says **TREND · BEAUTY · LIFESTYLE** and **everyday finds**, which does not match the Danish beauty positioning on `/da/`.

### 9. Listing cards show empty ratings

Home, shop, category, and search cards show **0 (0)** under product names. Hollister Store data for this check had no guest-facing review content on the card. The cards still print a zero score.

### 10. Apex HTML is still an empty shop shell

Every checked apex URL returned the same **1914**-byte HTML document: empty `#root`, no `<h1>`, title `Hudpleje, makeup og hårpleje | Zebiza.com`. That includes `/da/`, a category, an in-stock product, cart, checkout, and search.

After JavaScript, the guest UI renders. A crawler that does not execute the app still receives the empty shell.

Related public URLs on the same apex:

- `https://zebiza.com/merchant-feed.xml` → `text/html`, same 1914-byte shell
- `https://zebiza.com/brand/logo.webp` → `text/html`, same shell
- `https://zebiza.com/sitemap.xml` → XML, **249** URLs
- `https://zebiza.com/robots.txt` → plain text, points at the sitemap

`https://zebiza-com.pages.dev/da/` returned prerendered HTML with an `<h1>`, and `https://zebiza-com.pages.dev/merchant-feed.xml` returned `application/xml`. Guests on `zebiza.com` are not receiving that Pages response.

### 11. Other guest-facing copy and layout issues

- `/da/shop` document title is English: **Butik | Makeup, Skincare & Beauty Tools Online | Zebiza**, while the page itself is Danish.
- Header navigation is only **Shop**, **Bad og sæbe**, and **Tilbud**.
- Shop and category filters show two categories both named **Beauty tools**, with counts 7 and 5. The filter panel also shows headings **Brand**, **Farve/variant**, **Egnet til gave**, and **Beauty/livsstil-type** with no options under them in the rendered text.
- Homepage **Nye produkter** includes **Krøllejern Demeliss 1200 W (Refurbished A)**.
- On a 390 px mobile homepage, the cookie banner covers the hero buttons **Se hudpleje** and **Se hårpleje** until the guest accepts or rejects cookies.
- `/da/hjaelp` is a guest 404. The live header observed here did not show a Help link.

## Excluded from this note

- Cause of `shipping_unknown`. Checkout was not submitted.
- Published out-of-stock product pages showing **Ingen resultater fundet**, including `/da/produkt/hat-puma-classic-cuff-beige-onesize`. That is the PR #7 / slug-lookup defect. Live deploy of PR #7 needs owner yes.
- Draft products. No draft was published.
- `GET /wp-json/zac/v1/resolve-product` was not called.

## What was left unchanged

- Live apex still serves `/assets/index-CCeLE1MY.js`.
- Product **301313** remains `publish`.
- No production deploy, no service restart, no order, no email, no price/stock/checkout/DNS change.
- PR #7 was not deployed.
