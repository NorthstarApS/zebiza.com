#!/usr/bin/env node
/**
 * Read-only contract test for published out-of-stock product pages.
 * Does not call ZAC resolve-product and does not write to WooCommerce.
 */

const ORIGIN = (process.env.VITE_WP_API_BASE || "https://zebiza.com").replace(/\/$/, "");

async function getJson(path) {
  const res = await fetch(`${ORIGIN}${path}`, { headers: { Accept: "application/json" } });
  const text = await res.text();
  let body = null;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { status: res.status, body };
}

async function lookupPublishedProduct(slug) {
  const primary = await getJson(
    `/wp-json/wc/store/v1/products?slug=${encodeURIComponent(slug)}&per_page=1&lang=da`,
  );
  if (primary.status !== 200 || !Array.isArray(primary.body)) {
    throw new Error(`primary lookup failed for ${slug}: HTTP ${primary.status}`);
  }
  if (primary.body.length) return { source: "store-slug-lang", product: primary.body[0] };

  for (const stock of ["outofstock", "onbackorder"]) {
    const retry = await getJson(
      `/wp-json/wc/store/v1/products?slug=${encodeURIComponent(slug)}&per_page=1&stock_status=${stock}`,
    );
    if (retry.status === 200 && Array.isArray(retry.body) && retry.body.length) {
      return { source: `store-slug-${stock}`, product: retry.body[0] };
    }
  }

  const wp = await getJson(`/wp-json/wp/v2/product?slug=${encodeURIComponent(slug)}&per_page=1`);
  const id = Array.isArray(wp.body) ? wp.body[0]?.id : null;
  if (!id) return { source: "missing", product: null };
  const byId = await getJson(`/wp-json/wc/store/v1/products/${id}?lang=da`);
  if (byId.status !== 200 || !byId.body?.id) return { source: "wp-slug-store-miss", product: null };
  return { source: "wp-slug-then-store-id", product: byId.body };
}

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

const cases = [
  {
    name: "published out-of-stock 301313",
    slug: "hat-puma-classic-cuff-beige-onesize",
    expectId: 301313,
    expectInStock: false,
  },
  {
    name: "published out-of-stock 301278",
    slug: "padel-bat-harlem-padel-nirvana-12k-sort-graa",
    expectId: 301278,
    expectInStock: false,
  },
  {
    name: "published in-stock control",
    slug: "dameparfume-hollister-festival-nite-edp-100-ml",
    expectId: 301222,
    expectInStock: true,
  },
  {
    name: "unpublished draft slug stays hidden",
    slug: "curler-fama-fabre",
    expectId: null,
  },
  {
    name: "unknown slug stays missing",
    slug: "zebiza-oos-pdp-missing-slug-20261219",
    expectId: null,
  },
];

let failed = 0;
for (const testCase of cases) {
  try {
    const defaultList = await getJson(
      `/wp-json/wc/store/v1/products?slug=${encodeURIComponent(testCase.slug)}&per_page=1&lang=da`,
    );
    const langOos = await getJson(
      `/wp-json/wc/store/v1/products?slug=${encodeURIComponent(testCase.slug)}&per_page=1&lang=da&stock_status=outofstock`,
    );
    const result = await lookupPublishedProduct(testCase.slug);

    if (testCase.expectId == null) {
      assert(result.product == null, `${testCase.name}: expected no product, got ${result.product?.id}`);
    } else {
      assert(result.product?.id === testCase.expectId, `${testCase.name}: expected id ${testCase.expectId}, got ${result.product?.id}`);
      assert(
        result.product?.is_in_stock === testCase.expectInStock,
        `${testCase.name}: expected is_in_stock ${testCase.expectInStock}`,
      );
      if (testCase.expectInStock === false) {
        assert(
          Array.isArray(defaultList.body) && defaultList.body.length === 0,
          `${testCase.name}: default slug lookup should omit the out-of-stock product`,
        );
        assert(
          Array.isArray(langOos.body) && langOos.body.length === 0,
          `${testCase.name}: lang=da plus stock_status=outofstock should stay empty`,
        );
        assert(
          result.source === "store-slug-outofstock" || result.source === "wp-slug-then-store-id",
          `${testCase.name}: unexpected source ${result.source}`,
        );
      } else {
        assert(result.source === "store-slug-lang", `${testCase.name}: in-stock product should resolve on the default lookup`);
      }
    }
    console.log(`PASS ${testCase.name} source=${result.source} id=${result.product?.id ?? "none"}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL ${testCase.name}: ${err.message}`);
  }
}

if (failed) {
  console.error(`\n${failed} failed`);
  process.exit(1);
}
console.log("\nAll out-of-stock PDP lookup checks passed");
