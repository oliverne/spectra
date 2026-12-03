import { type Locale, ui } from "../i18n/ui";
import { localizePath } from "../i18n/utils";
import { categoryOrder, getCatalogByCategory } from "./catalog/index";

export interface NavItem {
  label: string;
  href: string;
  badge?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export interface SearchItem {
  title: string;
  category: string;
  href: string;
  keywords?: string;
}

const guideSlugs = ["getting-started", "theming", "migration", "browsers"] as const;

export function getNavGroups(lang: Locale): NavGroup[] {
  const t = ui[lang];
  const groups: NavGroup[] = [
    {
      title: t.categories.guides,
      items: guideSlugs.map((slug) => ({
        label: t.guides[slug],
        href: localizePath(`/docs/${slug}/`, lang),
      })),
    },
  ];

  for (const cat of categoryOrder) {
    const items = getCatalogByCategory(cat);
    groups.push({
      title: t.categories[cat],
      items: items.map((item) => ({
        label: item.title[lang],
        href: localizePath(`/docs/${cat}/${item.slug}/`, lang),
        badge: item.bundles.includes("exp")
          ? "Exp"
          : item.bundles.includes("rtl")
            ? "RTL"
            : undefined,
      })),
    });
  }

  return groups;
}

export function getFlatNavItems(lang: Locale): NavItem[] {
  return getNavGroups(lang).flatMap((group) => group.items);
}

export function getPrevNext(lang: Locale, pathname: string): { prev?: NavItem; next?: NavItem } {
  const flat = getFlatNavItems(lang);
  const normalized = pathname.replace(/\/+$/, "") || "/";
  const index = flat.findIndex((item) => (item.href.replace(/\/+$/, "") || "/") === normalized);
  if (index === -1) return {};
  return {
    prev: index > 0 ? flat[index - 1] : undefined,
    next: index < flat.length - 1 ? flat[index + 1] : undefined,
  };
}

export function getSearchItems(lang: Locale): SearchItem[] {
  const t = ui[lang];
  const items: SearchItem[] = [
    {
      title: t.nav.gallery,
      category: t.siteName,
      href: localizePath("/gallery/", lang),
      keywords: "showcase examples components",
    },
    {
      title: t.nav.tokens,
      category: t.siteName,
      href: localizePath("/tokens/", lang),
      keywords: "css custom properties theme variables",
    },
    {
      title: t.nav.icons,
      category: t.siteName,
      href: localizePath("/icons/", lang),
      keywords: "pure css icons svg-free",
    },
  ];

  for (const group of getNavGroups(lang)) {
    for (const item of group.items) {
      items.push({
        title: item.label,
        category: group.title,
        href: item.href,
      });
    }
  }

  return items;
}
