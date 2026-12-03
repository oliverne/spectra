import type { CatalogItem } from "./types";

export const rtlCatalog: CatalogItem[] = [
  {
    slug: "rtl",
    category: "rtl",
    bundles: ["rtl"],
    title: { en: "Right-to-Left (RTL)", ko: "RTL (오른쪽에서 왼쪽)" },
    summary: {
      en: "Dedicated RTL bundle combining base, experimentals, and directional overrides.",
      ko: "기본 번들과 실험적 번들에 방향성 오버라이드를 결합한 RTL 전용 번들입니다.",
    },
    description: {
      en: "Use `spectra-rtl.css` with `<html dir=\"rtl\">`. It mirrors `.table` alignment and `.off-canvas` toggle/sidebar placement while intentionally preserving physical direction utilities (`.ml-*`, `.float-left`).",
      ko: "`<html dir=\"rtl\">`와 함께 `spectra-rtl.css`를 로드합니다. `.table` 정렬과 `.off-canvas` 토글/사이드바 위치를 반전하며, 물리 방향 유틸리티(`.ml-*`, `.float-left`)는 기존 의미를 유지합니다.",
    },
    classes: [
      { name: ".table (RTL)", description: { en: "Aligns table cells to the right", ko: "테이블 셀 우측 정렬" } },
      { name: ".off-canvas-toggle / .off-canvas-sidebar (RTL)", description: { en: "Swaps toggle and drawer to right side", ko: "토글과 드로어를 우측으로 배치" } },
    ],
    tokens: ["--spectra-space-2"],
    examples: [
      {
        id: "rtl-demo",
        title: { en: "RTL Table & Off-canvas", ko: "RTL 테이블 및 오프캔버스" },
        bundles: ["rtl", "icons"],
        rtl: true,
        minHeight: 220,
        html: `<table class="table table-striped" style="margin-bottom:1rem;">
  <thead><tr><th>المكون</th><th>الحالة</th></tr></thead>
  <tbody><tr><td>الجدول (Table)</td><td><span class="label label-primary">RTL</span></td></tr></tbody>
</table>
<div class="off-canvas" style="height:120px;border:1px solid #dadee4;border-radius:.2rem;">
  <a class="off-canvas-toggle btn btn-primary btn-action" href="#rtl-sb"><i class="icon icon-menu"></i></a>
  <div id="rtl-sb" class="off-canvas-sidebar" style="padding:.75rem;">RTL Sidebar</div>
  <a class="off-canvas-overlay" href="#close"></a>
  <div class="off-canvas-content" style="padding:.75rem 3rem .75rem .75rem;">محتوى الصفحة من اليمين إلى اليسار</div>
</div>`,
      },
    ],
  },
];
