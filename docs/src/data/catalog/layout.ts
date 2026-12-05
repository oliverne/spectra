import type { CatalogItem } from "./types";

export const layoutCatalog: CatalogItem[] = [
  {
    slug: "grid",
    category: "layout",
    bundles: ["base"],
    title: { en: "Flexbox Grid", ko: "플렉스박스 그리드" },
    summary: {
      en: "12-column responsive Flexbox grid with 6 static breakpoints.",
      ko: "6개 정적 브레이크포인트를 지원하는 12컬럼 반응형 플렉스박스 그리드입니다.",
    },
    description: {
      en: "Wrap `.column` elements inside `.columns` (and optionally `.container`). Breakpoints at `480px` (`xs`), `600px` (`sm`), `840px` (`md`), `960px` (`lg`), and `1280px` (`xl`) stay static in media queries while column gutter uses `--spectra-space-2`.",
      ko: "`.columns` 내부에 `.column`과 `.col-1`~`.col-12`를 배치합니다. `480px`(`xs`), `600px`(`sm`), `840px`(`md`), `960px`(`lg`), `1280px`(`xl`) 미디어 쿼리 경계는 정적이며, 간격은 `--spectra-space-2`를 사용합니다.",
    },
    classes: [
      { name: ".container / .grid-xs..xl", description: { en: "Centered max-width page container", ko: "가운데 정렬 최대 너비 컨테이너" } },
      { name: ".columns / .col-gapless / .col-oneline", description: { en: "Flex row wrapper and gutter modifiers", ko: "Flex 행 래퍼 및 여백 제어" } },
      { name: ".col-1 – .col-12 / .col-auto", description: { en: "12-column percentage or auto widths", ko: "12컬럼 비율 및 자동 너비" } },
      { name: ".col-{xs,sm,md,lg,xl}-{1..12}", description: { en: "Responsive column widths", ko: "반응형 브레이크포인트별 너비" } },
      { name: ".show-{xs..xl} / .hide-{xs..xl}", description: { en: "Responsive visibility helpers", ko: "화면 크기별 표시/숨김 유틸리티" } },
    ],
    tokens: ["--spectra-space-2", "--spectra-layout-spacing"],
    examples: [
      {
        id: "grid-columns",
        title: { en: "12-Column Grid & Offsets", ko: "12컬럼 그리드 및 오프셋" },
        minHeight: 160,
        extraCss: `.grid-box { background: #f0f1f4; border: 1px solid #dadee4; padding: .4rem; text-align: center; border-radius: .1rem; font-size: .7rem; }`,
        html: `<div class="container">
  <div class="columns" style="margin-bottom:.5rem;">
    <div class="column col-4"><div class="grid-box">.col-4</div></div>
    <div class="column col-4"><div class="grid-box">.col-4</div></div>
    <div class="column col-4"><div class="grid-box">.col-4</div></div>
  </div>
  <div class="columns" style="margin-bottom:.5rem;">
    <div class="column col-3"><div class="grid-box">.col-3</div></div>
    <div class="column col-6"><div class="grid-box">.col-6</div></div>
    <div class="column col-3"><div class="grid-box">.col-3</div></div>
  </div>
  <div class="columns">
    <div class="column col-6 col-mx-auto"><div class="grid-box">.col-6 .col-mx-auto</div></div>
  </div>
</div>`,
      },
    ],
  },
  {
    slug: "hero",
    category: "layout",
    bundles: ["base"],
    title: { en: "Hero", ko: "히어로" },
    summary: {
      en: "Full-width banner containers for page introductions and callouts.",
      ko: "페이지 상단 소개와 주요 콜아웃을 위한 전체 너비 배너 컨테이너입니다.",
    },
    description: {
      en: "Use `.hero` with `.hero-body` and optional `.hero-sm` or `.hero-lg` vertical padding modifiers.",
      ko: "`.hero`와 `.hero-body`를 사용하며, `.hero-sm` 또는 `.hero-lg`로 상하 여백을 조절합니다.",
    },
    classes: [
      { name: ".hero", description: { en: "Flex column banner container", ko: "Flex 컬럼 배너 컨테이너" } },
      { name: ".hero-sm / .hero-lg", description: { en: "Compact or spacious vertical padding", ko: "작거나 넓은 수직 여백 변형" } },
      { name: ".hero-body", description: { en: "Inner content wrapper", ko: "내부 콘텐츠 래퍼" } },
    ],
    tokens: ["--spectra-space-2", "--spectra-color-background"],
    examples: [
      {
        id: "hero-banner",
        title: { en: "Hero Banner", ko: "히어로 배너" },
        minHeight: 160,
        html: `<div class="hero hero-sm bg-gray" style="border-radius:.2rem;">
  <div class="hero-body">
    <h1>Spectra CSS</h1>
    <p>Lightweight pure CSS framework with runtime <code>--spectra-*</code> tokens.</p>
    <a class="btn btn-primary" href="#start">Get Started</a>
  </div>
</div>`,
      },
    ],
  },
  {
    slug: "navbar",
    category: "layout",
    bundles: ["base"],
    title: { en: "Navbar", ko: "네비게이션 바" },
    summary: {
      en: "Flexible horizontal header bar with left, center, and right sections.",
      ko: "좌측, 중앙, 우측 섹션을 유연하게 배치하는 가로형 네비게이션 바입니다.",
    },
    description: {
      en: "Compose `.navbar` with `.navbar-section`, `.navbar-center`, and `.navbar-brand` to align logos, links, and search inputs.",
      ko: "`.navbar` 내부에 `.navbar-section`, `.navbar-center`, `.navbar-brand`를 배치해 로고, 링크, 검색창을 정렬합니다.",
    },
    classes: [
      { name: ".navbar", description: { en: "Top-level flex bar", ko: "최상위 Flex 바" } },
      { name: ".navbar-section", description: { en: "Left or right aligned flex section", ko: "좌/우 정렬 섹션" } },
      { name: ".navbar-center", description: { en: "Centered brand or title slot", ko: "중앙 정렬 슬롯" } },
      { name: ".navbar-brand", description: { en: "Emphasized brand link", ko: "강조된 브랜드 링크" } },
    ],
    tokens: ["--spectra-font-size-lg", "--spectra-space-2"],
    examples: [
      {
        id: "navbar-example",
        title: { en: "3-Section Navbar", ko: "3단 네비게이션 바" },
        minHeight: 90,
        html: `<header class="navbar" style="padding:.5rem .75rem;border:1px solid #dadee4;border-radius:.2rem;">
  <section class="navbar-section">
    <a href="#home" class="navbar-brand mr-2">Spectra</a>
    <a href="#docs" class="btn btn-link">Docs</a>
    <a href="#tokens" class="btn btn-link">Tokens</a>
  </section>
  <section class="navbar-section">
    <div class="input-group input-inline">
      <input class="form-input" type="text" placeholder="Search" />
      <button class="btn btn-primary input-group-btn">Go</button>
    </div>
  </section>
</header>`,
      },
    ],
  },
];
