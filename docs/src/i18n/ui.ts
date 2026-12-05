export type Locale = "en" | "ko";

export const ui = {
  en: {
    siteName: "Spectra",
    siteTagline: "Pure CSS, Token-Native UI Kit",
    nav: {
      docs: "Docs",
      gallery: "Gallery",
      tokens: "Tokens & Gallery",
      searchPlaceholder: "Search components, tokens, guides…",
      searchShort: "Search…",
      switchLang: "한국어",
      toggleTheme: "Toggle theme",
      menu: "Menu",
    },
    categories: {
      guides: "Getting Started",
      elements: "Elements",
      layout: "Layout",
      components: "Components",
      utilities: "Utilities",
      rtl: "RTL",
    },
    guides: {
      "getting-started": "Installation & Usage",
      theming: "CSS Token Theming",
      migration: "Migrating from Spectre.css",
      browsers: "Browser Support",
    },
    preview: {
      preview: "Preview",
      code: "Code",
      copy: "Copy",
      copied: "Copied",
      themeLabel: "Theme",
      openBlank: "Isolated iframe",
    },
    themes: {
      default: "Neutral (Default)",
      ocean: "Ocean",
      emerald: "Emerald",
      rose: "Rose",
      amber: "Amber",
      indigo: "Indigo",
    },
    docs: {
      onThisPage: "On this page",
      previous: "Previous",
      next: "Next",
      bundleLabel: "Bundle",
      classesHeading: "Class Reference",
      tokensHeading: "CSS Custom Properties",
      examplesHeading: "Examples",
      classCol: "Class",
      descriptionCol: "Description",
      tokenCol: "Token",
      defaultCol: "Default Value",
      noResults: "No matching results found.",
    },
    footer: {
      derived:
        "Derived from Spectre.css v0.5.9 by Yan Zhu (MIT).",
      builtWith: "Pure CSS · --spectra-* tokens · Zero JS",
    },
  },
  ko: {
    siteName: "Spectra",
    siteTagline: "Pure CSS, 토큰 네이티브 UI 키트",
    nav: {
      docs: "문서",
      gallery: "갤러리",
      tokens: "토큰",
      searchPlaceholder: "컴포넌트, 토큰, 가이드 검색…",
      searchShort: "검색…",
      switchLang: "English",
      toggleTheme: "테마 전환",
      menu: "메뉴",
    },
    categories: {
      guides: "시작하기",
      elements: "기본 요소",
      layout: "레이아웃",
      components: "컴포넌트",
      utilities: "유틸리티",
      rtl: "RTL 지원",
    },
    guides: {
      "getting-started": "설치 및 사용법",
      theming: "CSS 토큰 테마",
      migration: "Spectre.css에서 마이그레이션",
      browsers: "브라우저 지원",
    },
    preview: {
      preview: "미리보기",
      code: "코드",
      copy: "복사",
      copied: "복사됨",
      themeLabel: "테마",
      openBlank: "격리된 iframe",
    },
    themes: {
      default: "뉴트럴 (기본)",
      ocean: "오션",
      emerald: "에메랄드",
      rose: "로즈",
      amber: "앰버",
      indigo: "인디고",
    },
    docs: {
      onThisPage: "이 페이지 목차",
      previous: "이전",
      next: "다음",
      bundleLabel: "번들",
      classesHeading: "클래스 레퍼런스",
      tokensHeading: "CSS 커스텀 프로퍼티",
      examplesHeading: "예제",
      classCol: "클래스",
      descriptionCol: "설명",
      tokenCol: "토큰",
      defaultCol: "기본값",
      noResults: "일치하는 항목이 없습니다.",
    },
    footer: {
      derived:
        "Yan Zhu의 Spectre.css v0.5.9에서 파생되었습니다. MIT 라이선스로 배포됩니다.",
      builtWith: "표준 CSS · --spectra-* 커스텀 프로퍼티 · 제로 JS 런타임",
    },
  },
} as const;

export type ThemePresetKey = keyof typeof ui.en.themes;

export const themePresets: Record<
  ThemePresetKey,
  { label: { en: string; ko: string }; swatch: string; vars: Record<string, string> }
> = {
  default: {
    label: { en: "Neutral (Default)", ko: "뉴트럴 (기본)" },
    swatch: "#18181b",
    vars: {},
  },
  ocean: {
    label: { en: "Ocean", ko: "오션" },
    swatch: "#0284c7",
    vars: {
      "--spectra-color-primary": "#0284c7",
      "--spectra-color-primary-hover": "#0369a1",
      "--spectra-color-primary-active": "#075985",
      "--spectra-color-focus-ring": "rgb(2 132 199 / 20%)",
      "--spectra-color-link": "#0284c7",
    },
  },
  emerald: {
    label: { en: "Emerald", ko: "에메랄드" },
    swatch: "#059669",
    vars: {
      "--spectra-color-primary": "#059669",
      "--spectra-color-primary-hover": "#047857",
      "--spectra-color-primary-active": "#065f46",
      "--spectra-color-focus-ring": "rgb(5 150 105 / 20%)",
      "--spectra-color-link": "#059669",
    },
  },
  rose: {
    label: { en: "Rose", ko: "로즈" },
    swatch: "#e11d48",
    vars: {
      "--spectra-color-primary": "#e11d48",
      "--spectra-color-primary-hover": "#be123c",
      "--spectra-color-primary-active": "#9f1239",
      "--spectra-color-focus-ring": "rgb(225 29 72 / 20%)",
      "--spectra-color-link": "#e11d48",
    },
  },
  amber: {
    label: { en: "Amber", ko: "앰버" },
    swatch: "#d97706",
    vars: {
      "--spectra-color-primary": "#d97706",
      "--spectra-color-primary-hover": "#b45309",
      "--spectra-color-primary-active": "#92400e",
      "--spectra-color-focus-ring": "rgb(217 119 6 / 20%)",
      "--spectra-color-link": "#d97706",
    },
  },
  indigo: {
    label: { en: "Indigo", ko: "인디고" },
    swatch: "#5755d9",
    vars: {
      "--spectra-color-primary": "#5755d9",
      "--spectra-color-primary-hover": "#4240d4",
      "--spectra-color-primary-active": "#3a38d2",
      "--spectra-color-focus-ring": "rgb(87 85 217 / 20%)",
      "--spectra-color-link": "#5755d9",
    },
  },
};
