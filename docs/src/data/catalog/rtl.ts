import type { CatalogItem } from "./types";

export const rtlCatalog: CatalogItem[] = [
  {
    slug: "rtl",
    category: "rtl",
    bundles: ["rtl"],
    title: { en: "Right-to-Left (RTL)", ko: "RTL (오른쪽에서 왼쪽)" },
    summary: {
      en: "Dedicated RTL bundle combining the base bundle with table directional overrides.",
      ko: "기본 번들에 테이블 방향성 오버라이드를 결합한 RTL 전용 번들입니다.",
    },
    description: {
      en: "Use `spectra-rtl.css` with `<html dir=\"rtl\">`. It mirrors `.table` alignment while intentionally preserving physical direction utilities (`.ml-*`, `.float-left`).",
      ko: "`<html dir=\"rtl\">`와 함께 `spectra-rtl.css`를 로드합니다. `.table` 정렬을 우측으로 반전하며, 물리 방향 유틸리티(`.ml-*`, `.float-left`)는 기존 의미를 유지합니다.",
    },
    classes: [
      { name: ".table (RTL)", description: { en: "Aligns table cells to the right", ko: "테이블 셀 우측 정렬" } },
    ],
    tokens: [],
    examples: [
      {
        id: "rtl-demo",
        title: { en: "RTL Table Alignment", ko: "RTL 테이블 정렬" },
        bundles: ["rtl"],
        rtl: true,
        minHeight: 120,
        html: `<table class="table table-striped">
  <thead><tr><th>المكون</th><th>الحالة</th></tr></thead>
  <tbody><tr><td>الجدول (Table)</td><td><span class="label label-primary">RTL</span></td></tr></tbody>
</table>`,
      },
    ],
  },
];
