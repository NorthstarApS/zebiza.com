# Isolated candidate: remaining Zebiza guest defects

**Objective:** `zebiza-guest-defects-isolated-20261219`  
**Status:** Unpublished candidate only. Not deployed. Not published to the live shop.  
**Base:** `cursor/zebiza-recovery-evidence-20261218-4eca`  
**Source note:** PR #8, `reports/ZEBIZA_GUEST_DEFECTS_NOTE_20261219.md`

Live deploy needs owner yes. PR #7 and PR #8 were not published. Drafts were not published. `GET /wp-json/zac/v1/resolve-product` was not called. Product 301313 was not unpublished. `_zac_manual_hold` was not removed. The checkout-total fix was not published. Live price, stock, checkout, and DNS were not changed.

## Local candidate results

Observed on the local candidate at `http://127.0.0.1:8080` on 2026-12-19, using the live Store API as a read-only catalog source.

| Guest defect from PR #8 | Candidate result |
|---|---|
| Shop and category lists stop at 48 | `/da/shop` listed 178 beauty products. `/da/kategori/hudpleje-ansigt` listed 59. `/da/kategori/harpleje` listed 70 after hiding non-beauty and refurbished items from the hair category. |
| Tilbud is an empty dead end | Header and footer hide Tilbud while the sale query returns no products. `/da/tilbud` stays reachable and says there are no current offers. |
| Footer collection labels land on another page | Collection URLs keep their own heading. `/da/livsstil` listed 7 body-care products. `/da/gaver` listed 1 fragrance product and used singular `1 resultat`. |
| Contact and cookie pages show shortcodes | `/da/kontakt` and `/da/cookiepolitik` rendered readable copy. Contact still has the form and `customer@zebiza.com`. |
| Search title says the page was not found | `/da/soeg?q=hollister` title was `hollister – Shop · Zebiza.com` and the count was `1 resultat`. |
| Brand pages 404 | `/da/brands` listed brands. `/da/brand/hollister` showed the Hollister product. |
| Non-beauty products are searchable | Search for `gasmaske` and `tandbørste` returned no products. |
| English chrome stays mixed | `/en/` title, hero, nav, and inspiration tiles rendered in English. Product names and descriptions stay in the catalog language. Store queries for `en`, `de`, and `sv` currently return no products, so the candidate reads the Danish catalog and keeps the UI language. |
| Listing cards show `0 (0)` | Shop, search, and product cards did not print a zero rating. |
| Apex HTML is an empty shell | Local prerender wrote HTML with an `<h1>` for home, shop, brands, and the Hollister product. Live `zebiza.com` was not changed. |
| Other copy and layout issues | Shop title is `Shop \| Zebiza`. Nav shows the beauty categories. The category filter shows one Beauty tools entry. The homepage did not show the refurbished curling iron. This candidate has no cookie banner covering the mobile hero. `/da/hjaelp` redirected to `/da/kontakt`. |

The Negle nav points at `/da/kategori/nails`. The Store category query for that id returned no products, while nail polish products are assigned to Beauty tools. The candidate lists those name matches on Negle and Neglepleje, so the category is no longer an empty dead end.

The in-stock Hollister product page still showed **På lager**, **180 kr.**, **Læg i kurv**, and **Køb nu**. Pasted schema JSON was removed from the visible product description.

## Checks

- `npm run typecheck` passed.
- `npm run build` passed, including prerender of 178 product pages, 29 category pages, and 71 brand pages.
- `npm run qa:ssr` passed 31 of 31 sampled prerendered pages.
- `npm run lint` still reports the existing repository errors in `src/components/ui/command.tsx`, `src/components/ui/textarea.tsx`, and `tailwind.config.ts`. Those files were not part of this candidate.

## Left unchanged

- Live apex still serves the current production bundle until an owner-approved deploy.
- No production deploy, service restart, order, payment, email, or marketing action.
- Checkout totals, prices, stock, and DNS were not changed.
