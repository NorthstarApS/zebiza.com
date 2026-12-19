import { useEffect, useMemo, useState } from "react";
import { useProducts } from "./useProducts";

/** Debounced product search hook. Empty terms do not fetch the catalog. */
export function useSearch(
  term: string,
  options: { completeListing?: boolean; perPage?: number } = {},
) {
  const [debounced, setDebounced] = useState(term);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(term), 250);
    return () => clearTimeout(id);
  }, [term]);

  const search = debounced.trim();
  const completeListing = options.completeListing ?? true;
  const query = useMemo(
    () => ({
      search,
      orderby: "relevance" as const,
      beautyOnly: true,
      completeListing,
      perPage: completeListing ? undefined : (options.perPage ?? 8),
    }),
    [search, completeListing, options.perPage],
  );

  const result = useProducts(query, search.length > 0);
  return { ...result, term: debounced, enabled: search.length > 0 };
}
