import { type Locale, ui } from "./ui";

export function getLangFromUrl(url: URL): Locale {
  const [, first] = url.pathname.split("/");
  if (first === "ko") {
    return "ko";
  }
  return "en";
}

export function useTranslations(lang: Locale) {
  return ui[lang];
}

export function localizePath(path: string, lang: Locale): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (lang === "ko") {
    if (normalized === "/") {
      return "/ko/";
    }
    if (normalized.startsWith("/ko/")) {
      return normalized;
    }
    return `/ko${normalized}`;
  }
  if (normalized === "/ko/") {
    return "/";
  }
  if (normalized.startsWith("/ko/")) {
    return normalized.slice(3) || "/";
  }
  return normalized;
}

export function switchLocalePath(pathname: string, targetLang: Locale): string {
  return localizePath(pathname, targetLang);
}
