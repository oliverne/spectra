import type { BundleName } from "../../components/PreviewFrame.astro";
import type { Locale } from "../../i18n/ui";

export type CategoryKey =
  | "elements"
  | "layout"
  | "components"
  | "experimentals"
  | "utilities"
  | "rtl";

export interface CatalogExample {
  id: string;
  title: Record<Locale, string>;
  description?: Record<Locale, string>;
  html: string;
  bundles?: BundleName[];
  minHeight?: number;
  rtl?: boolean;
  extraCss?: string;
}

export interface ClassRef {
  name: string;
  description: Record<Locale, string>;
}

export interface CatalogItem {
  slug: string;
  category: CategoryKey;
  bundles: BundleName[];
  title: Record<Locale, string>;
  summary: Record<Locale, string>;
  description: Record<Locale, string>;
  classes: ClassRef[];
  tokens: string[];
  examples: CatalogExample[];
}
