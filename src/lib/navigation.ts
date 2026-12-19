import type { Dictionary } from "@/i18n";

export interface NavItem {
  key: string;
  path: string;
  label?: string;
  accent?: "trend" | "beauty" | "deal";
  dictKey?: keyof Dictionary["nav"];
}

/**
 * Primary navigation — beauty universes with real inventory.
 * Lifestyle/home collections are demoted out of the main bar.
 */
export const mainNav: NavItem[] = [
  { key: "hudpleje", path: "/kategori/hudpleje-ansigt", dictKey: "hudpleje", accent: "beauty" },
  { key: "makeup", path: "/kategori/kosmetik-ansigt", dictKey: "makeup" },
  { key: "haar", path: "/kategori/harpleje", dictKey: "haar" },
  { key: "negle", path: "/kategori/nails", dictKey: "negle" },
  { key: "parfume", path: "/kategori/parfume-dufte", dictKey: "parfume" },
  { key: "tools", path: "/kategori/beauty-tools", dictKey: "tools" },
  { key: "maend", path: "/kategori/barbering-grooming", dictKey: "maend" },
  { key: "brands", path: "/brands", dictKey: "brands" },
  { key: "tilbud", path: "/tilbud", accent: "deal", dictKey: "tilbud" },
];

/** Secondary / footer merchandising collections still routable. */
export const collectionSlugMap: Record<string, string> = {
  nyheder: "nyheder",
  populaert: "populaert",
  beauty: "beauty",
  livsstil: "livsstil",
  gaver: "gaver",
  saeson: "saeson",
  hjem: "hjem",
  "personlig-pleje": "personlig-pleje",
  tilbud: "tilbud",
};
