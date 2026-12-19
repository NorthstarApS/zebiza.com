# Zebiza — `shipping_unknown` på seks kladder (`zebiza-shipping-unknown-20261219`)

**Observeret:** 2026-12-19 ca. 12:09–12:15 Europe/Copenhagen  
**Scope:** Find den konkrete årsag til eligibility `BLOCKED` / `shipping_unknown` for Woo-ID 300468, 300748, 300767, 300979, 301233 og 301296, og om DK-fragtquoten kan fornys uden at publicere.  
**Evidens-JSON:** `reports/zebiza-shipping-unknown-20261219.json`

## Konklusion

Den konkrete Datahub-årsag til `shipping_unknown` er **ikke læsbar fra dette miljø**. Strengen, `KNOWN_IN_STOCK` og eligibility-koden findes ikke i `NorthstarApS/zebiza.com`, i offentlige shop-bundles, eller i de GitHub-repos denne kørsel kan søge. Datahub/ZAC-kilden ligger på webhosten (`mail.skoleudstyr.dk` / `/mnt/webdata/www`), som denne cloud-VM ikke kan nå: SSH :22 timeout, port 3040 timeout, ingen `ZEBIZA_SSH_*` / `WP_ADMIN_*` i miljøet, og managed `Task` kan ikke placeres på den tilsluttede webdata-worker.

Det, der **er** evidens:

| Fund | Evidens 19. dec 2026 |
|---|---|
| De seks Woo-ID er stadig upublicerede | `GET /wp-json/wp/v2/product/{id}` → **401**; Store API → **404** |
| Nuværende Woo-lager 0 kan ikke genlæses offentligt | `wc/v3/products/{id}` → **401** |
| Datahub lager 1 / `KNOWN_IN_STOCK` er opgavens input | Ikke genmålt her |
| Shop-checkout har en DK-fragtpris uden Datahub-quote | 18. dec: Store API valgte `flat_rate:3` **Fragt 59 kr.** på daværende publiceret `301296` |
| Manglende Woo-vægt er ikke i sig selv publish-stop | 31 af 183 publicerede in-stock Store-varer har tom vægt, heraf 30 CJ-SKU |
| DK-fragtquote kan ikke fornys herfra | Ingen quote-kommando, ingen Datahub-API, A2-produktion uden stående autorisation |

**Næste sikre handling:** læs Datahub/eligibility og quote-felter **read-only på webhosten**. Publicer ingen af de seks. Forny ikke quoten, før koden og den aktuelle quote-række er læst. Kald ikke `GET /wp-json/zac/v1/resolve-product/{catalog_product_id}` — det endpoint kan publicere.

## Hændelse under undersøgelsen

`GET https://zebiza.com/wp-json/zac/v1/resolve-product/301233` blev kaldt som katalog-opslag. Svaret var `action_taken: published_now`, `catalog_product_id: 301233`, `wp_product_id: 301313`, `generation_id: 15377`.

`301313` er **ikke** Woo-kladde `301233` (Cartier Déclaration, SKU `M0125955`). Det er et andet produkt: **Hat Puma "Classic Cuff" Beige Onesize**, SKU `M0705751`, publiceret `2026-12-19T12:10:39` (WP-lokaltid), Store API `is_in_stock: false`, pris minor `1523` DKK, tom vægt og tomme dimensioner.

Tællere efter kaldet: publicerede WP-produkter **216** (tidligere samme dag **215**); Store in-stock **183**; Store OOS **33** (tidligere **32**). De seks Woo-ID forblev 401/404.

Afpublicering af `301313` er en produktionsændring og kræver ejer-ja. Den er ikke udført.

Samme ID-fælde: katalog `301296` resolver til publiceret Woo `301312` (Champion-hættetrøje), mens Woo `301296` (Wella) stadig er upubliceret.

Katalog-ID 300468, 300748, 300767 og 300979 returnerede `no_generation` og publicerede ikke.

## 1. De seks Woo-varer

Navne og SKU fra november-kvalitetsfil og 18. dec Store-sample. Nuværende lager er ukendt offentligt. Opgaven angiver Woo-lager 0 og Datahub lager 1.

| Woo-ID | Navn | SKU | Offentlig status 19. dec | Pages-feed (forældet) |
|---|---|---|---|---|
| 300468 | Fama Fabre hårbørste Curler | V3401659 | WP 401 / Store 404 | `in_stock`, 61.95 DKK |
| 300748 | Olie til Skæg Trussardi PRIMO 50 ml | S05127438 | WP 401 / Store 404 | `in_stock`, 169.95 DKK |
| 300767 | Rejsetoilettaske Moos Passion | S4312011 | WP 401 / Store 404 | `in_stock`, 80.95 DKK |
| 300979 | CBD Behandling til Trætte Ben | V0103985 | WP 401 / Store 404 | `in_stock`, 290.95 DKK |
| 301233 | Dameparfume Cartier Déclaration Parfum | M0125955 | WP 401 / Store 404 | `in_stock`, 895.95 DKK |
| 301296 | Wella Permanent hårfarve i creme | — | WP 401 / Store 404 | ikke i Pages-feed |

Live apex `merchant-feed.xml` er HTML (SPA), så feed-lager er ikke aktuelt Woo-lager. Produkt-URL'er svarer HTTP 200 med SPA-skal (1914 bytes), uden Store-produktdata.

## 2. Hvad `shipping_unknown` ikke er, ud fra offentlig evidens

| Hypotese | Resultat |
|---|---|
| Woo shop-fragt mangler for DK | **Afvist som shop-checkout-årsag.** 18. dec fik publiceret `301296` raten `flat_rate:3` 59 kr. Det beviser shop-fragt, ikke Datahub-leverandørquote. |
| Tom Woo-vægt alene blokerer publicering | **Afvist som generel regel.** 31 publicerede in-stock varer har tom vægt og tomme mål, og er stadig i Store API. |
| De seks ID er ZAC-katalog-ID | **Afvist.** Katalog-resolve og Woo-produkt er forskellige navnerum. |
| `zac/v1/resolve-product` er et sikkert læsekald | **Afvist.** Katalog `301233` blev `published_now`. |
| Kvalitetsgate BLOCKED | Cartier `301233` var BLOCKED i november (billede+GTIN). Det forklarer ikke `shipping_unknown` for de fem andre. |

Uden Datahub-kode kan følgende **ikke** afgøres: manglende quote-række, udløbet quote, leverandør-API-fejl, manglende mål hos leverandøren, forkert land/lager, eller stale cache.

## 3. Kan DK-fragtquoten fornys uden at publicere?

**Ukendt / blokeret herfra.**

- Ingen offentlig eller repo-endpoint dokumenterer en quote-fornyelse.
- En fornyelse mod leverandør eller Datahub er produktionsvedligehold (A2). Ingen stående autorisation er registreret.
- Publicering er ikke nødvendig for at *undersøge* quoten, når host-læsning findes. Om selve fornyelsen skriver Woo-lager, pris eller publish-status kan først ses i koden.

Shoppens kundevendte DK-fragt (`flat_rate:3`) er en anden sag end Datahub-leverandørquoten. Den blev ikke ændret.

## 4. Adgang der mangler

| Behov | Status |
|---|---|
| Worker `/mnt/webdata/www @ mail.skoleudstyr.dk` (`aed9c789-6a5d-5a1c-a633-34c8cb270f63`) | Tilsluttet, men managed Task kan ikke targete den |
| SSH til `62.66.144.161:22` | Timeout fra cloud |
| ZAC API `:3040` / `zac-content-hub` | Timeout fra cloud; snapshot-sti `/mnt/webdata/www/zac-content-hub/apps/api` |
| WP admin / `wc/v3` | 401 |
| `viniko.dk/dashboard-api/overview` | 401 unauthorized |

## 5. Hvad der ikke blev gjort

- De seks kladder blev ikke publiceret
- De 19 kladder med Woo-lager blev ikke massepubliceret
- Pris, checkout, lager og DNS blev ikke ændret
- Ingen ordre, betaling, mail, Dinero, deploy eller service-genstart
- Quote blev ikke fornyet
- `301313` blev ikke afpubliceret

## 6. Read-only host-tjek (senere, på webhost)

```bash
# find eligibility-kilden; print ikke secrets
grep -RIn --include='*.php' --include='*.py' --include='*.ts' --include='*.js' \
  'shipping_unknown\|KNOWN_IN_STOCK' \
  /mnt/webdata/www/zac-content-hub /mnt/webdata/www/zebiza.com \
  /home/Northstar/web/zebiza.com/public_html

# Woo-kladde, stadig uden publish
wp post list --post_type=product --post_status=draft --include=300468,300748,300767,300979,301233,301296 \
  --fields=ID,post_title,post_status --path=/home/Northstar/web/zebiza.com/public_html
wp post meta get 300468 _stock
wp post meta get 300468 _stock_status
```

Derefter: læs quote-rækken for DK pr. SKU, og om en refresh-kommando skriver publish-status. Kør ikke refresh og publish før det er læst, og før A2/A3-ja hvis kørslen ændrer produktion.
