/**
 * Read-only check that the isolated shop listing is wired to follow Store API pages.
 * Does not publish, price, or change WordPress data.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const filters = readFileSync(resolve(root, "src/hooks/useFilters.ts"), "utf8");
const service = readFileSync(resolve(root, "src/services/woocommerce.ts"), "utf8");
const search = readFileSync(resolve(root, "src/hooks/useSearch.ts"), "utf8");
const home = readFileSync(resolve(root, "src/pages/Home.tsx"), "utf8");

const failures = [];
function assert(name, ok, detail = "") {
  if (!ok) failures.push(`${name}${detail ? `: ${detail}` : ""}`);
}

assert("shop filters request a complete listing", /completeListing:\s*true/.test(filters));
assert("shop filters no longer hardcode the first page of 48", !/perPage:\s*48/.test(filters));
assert("product service pages Store API results", /completeListing/.test(service) && /storeGetProductPages/.test(service));
assert("search stays on a short first page", /perPage:\s*24/.test(search) && !/completeListing/.test(search));
assert("home rails stay on eight products", /perPage:\s*8/.test(home) && !/completeListing/.test(home));

const headers = { "User-Agent": "Mozilla/5.0", Accept: "application/json" };
async function store(path) {
  const res = await fetch(`https://zebiza.com/wp-json/wc/store/v1${path}`, { headers });
  if (!res.ok) throw new Error(`Store ${res.status} for ${path}`);
  return {
    total: Number(res.headers.get("X-WP-Total") || 0),
    pages: Number(res.headers.get("X-WP-TotalPages") || 0),
    items: await res.json(),
  };
}

const page1 = await store("/products?per_page=48&page=1");
const page2 = await store("/products?per_page=48&page=2");
assert("Store API shop total is larger than one page of 48", page1.total > 48, `total ${page1.total}`);
assert("Store API page 2 still has products", page2.items.length > 0, `page2 ${page2.items.length}`);
assert("page 2 starts with a product missing from page 1", !page1.items.some((p) => p.id === page2.items[0]?.id));

if (failures.length) {
  console.error("FAIL");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      ok: true,
      storeTotal: page1.total,
      page1: page1.items.length,
      page2: page2.items.length,
      page2FirstId: page2.items[0]?.id,
      page2FirstSlug: page2.items[0]?.slug,
    },
    null,
    2,
  ),
);
