import { componentsCatalog } from "./components";
import { elementsCatalog } from "./elements";
import { experimentalsCatalog } from "./experimentals";
import { layoutCatalog } from "./layout";
import { rtlCatalog } from "./rtl";
import type { CatalogItem, CategoryKey } from "./types";
import { utilitiesCatalog } from "./utilities";

export const catalog: CatalogItem[] = [
  ...elementsCatalog,
  ...layoutCatalog,
  ...componentsCatalog,
  ...experimentalsCatalog,
  ...utilitiesCatalog,
  ...rtlCatalog,
];

export const categoryOrder: CategoryKey[] = [
  "elements",
  "layout",
  "components",
  "experimentals",
  "utilities",
  "rtl",
];

export function getCatalogByCategory(category: CategoryKey): CatalogItem[] {
  return catalog.filter((item) => item.category === category);
}

export function getCatalogItem(category: string, slug: string): CatalogItem | undefined {
  return catalog.find((item) => item.category === category && item.slug === slug);
}
