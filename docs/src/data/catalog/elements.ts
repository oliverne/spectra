import type { CatalogItem } from "./types";

export const elementsCatalog: CatalogItem[] = [
  {
    slug: "typography",
    category: "elements",
    bundles: ["base"],
    title: { en: "Typography", ko: "타이포그래피" },
    summary: {
      en: "Headings, paragraphs, semantic inline elements, blockquotes, and lists.",
      ko: "제목, 문단, 인라인 시맨틱 요소, 인용구 및 목록 스타일입니다.",
    },
    description: {
      en: "Spectra provides clean typographic defaults built on a 20px root scale (`0.8rem` body) with customizable font family, text color, and heading scale tokens.",
      ko: "Spectra는 20px 루트 스케일(`0.8rem` 본문)을 기반으로 글꼴, 텍스트 색상, 제목 크기 토큰으로 커스터마이징할 수 있는 타이포그래피 기본 스타일을 제공합니다.",
    },
    classes: [
      { name: "h1 – h6 / .h1 – .h6", description: { en: "Heading scale from 2rem down to 0.8rem", ko: "2rem부터 0.8rem까지의 제목 크기 체계" } },
      { name: "abbr[title]", description: { en: "Dotted underline abbreviation with help cursor", ko: "점선 밑줄과 도움말 커서가 적용된 약어" } },
      { name: "kbd", description: { en: "Keyboard shortcut badge", ko: "키보드 단축키 배지" } },
      { name: "mark", description: { en: "Highlighted inline text", ko: "강조 표시된 인라인 텍스트" } },
      { name: "blockquote", description: { en: "Left-bordered quotation with cite", ko: "왼쪽 테두리와 출처가 있는 인용 블록" } },
    ],
    tokens: [
      "--spectra-font-family-sans",
      "--spectra-font-size",
      "--spectra-line-height",
      "--spectra-color-text",
      "--spectra-color-text-muted",
    ],
    examples: [
      {
        id: "headings",
        title: { en: "Headings", ko: "제목" },
        minHeight: 220,
        html: `<h1>H1 Heading <small class="label">2rem</small></h1>
<h2>H2 Heading <small class="label">1.6rem</small></h2>
<h3>H3 Heading <small class="label">1.4rem</small></h3>
<h4>H4 Heading <small class="label">1.2rem</small></h4>
<h5>H5 Heading <small class="label">1rem</small></h5>
<h6>H6 Heading <small class="label">0.8rem</small></h6>`,
      },
      {
        id: "inline-and-quotes",
        title: { en: "Inline semantics & Blockquote", ko: "인라인 요소 및 인용구" },
        minHeight: 200,
        html: `<p>Use <kbd>Cmd</kbd> + <kbd>K</kbd> to open search, <mark>highlight</mark> key terms, or inspect <abbr title="Cascading Style Sheets">CSS</abbr>.</p>
<blockquote>
  <p>The best CSS framework is the one that stays out of your way and lets you theme with standard variables.</p>
  <cite>— Spectra Design System</cite>
</blockquote>`,
      },
    ],
  },
  {
    slug: "asian",
    category: "elements",
    bundles: ["base"],
    title: { en: "East Asian Typography", ko: "동아시아 타이포그래피" },
    summary: {
      en: "Optimized font stacks and underline/emphasis spacing for CJK languages.",
      ko: "한국어, 일본어, 중국어(CJK)에 최적화된 글꼴 스택과 밑줄/강조 규칙입니다.",
    },
    description: {
      en: "Automatically applies CJK-friendly fallback font stacks via `:lang(zh)`, `:lang(ja)`, `:lang(ko)` or `.lang-cjk` utility classes, plus clean `ins` and `u` underline offsets.",
      ko: "`:lang(ko)`, `:lang(ja)`, `:lang(zh)` 또는 `.lang-cjk` 클래스를 통해 동아시아 언어에 적합한 글꼴 스택과 깔끔한 `ins`/`u` 밑줄 간격을 적용합니다.",
    },
    classes: [
      { name: ".lang-zh / .lang-zh-hans / .lang-zh-hant", description: { en: "Chinese font stack", ko: "중국어(간체/번체) 글꼴 스택" } },
      { name: ".lang-ja", description: { en: "Japanese font stack", ko: "일본어 글꼴 스택" } },
      { name: ".lang-ko", description: { en: "Korean font stack", ko: "한국어 글꼴 스택" } },
      { name: ".lang-cjk", description: { en: "Combined CJK font stack", ko: "통합 CJK 글꼴 스택" } },
    ],
    tokens: ["--spectra-font-family-sans"],
    examples: [
      {
        id: "cjk-samples",
        title: { en: "CJK language classes", ko: "CJK 언어별 렌더링" },
        minHeight: 160,
        html: `<p class="lang-ko"><strong>한국어:</strong> 표준 CSS와 <mark>디자인 토큰</mark>으로 구축된 가벼운 UI 프레임워크입니다.</p>
<p class="lang-ja"><strong>日本語:</strong> 標準CSSと<ins>カスタムプロパティ</ins>で構築されています。</p>
<p class="lang-zh-hans"><strong>简体中文:</strong> 轻量级响应式<u>纯CSS</u>框架。</p>`,
      },
    ],
  },
  {
    slug: "tables",
    category: "elements",
    bundles: ["base"],
    title: { en: "Tables", ko: "테이블" },
    summary: {
      en: "Clean data tables with striped rows, hover states, and horizontal scroll.",
      ko: "줄무늬 행, 호버 상태, 가로 스크롤을 지원하는 깔끔한 데이터 테이블입니다.",
    },
    description: {
      en: "Add `.table` to any `<table>` element, then compose `.table-striped`, `.table-hover`, and `.table-scroll` as needed.",
      ko: "`<table>` 요소에 `.table`을 추가하고 필요에 따라 `.table-striped`, `.table-hover`, `.table-scroll`을 조합하세요.",
    },
    classes: [
      { name: ".table", description: { en: "Base table styling", ko: "기본 테이블 스타일" } },
      { name: ".table-striped", description: { en: "Alternating row backgrounds", ko: "줄무늬 행 배경" } },
      { name: ".table-hover", description: { en: "Row highlight on hover", ko: "마우스 오버 시 행 강조" } },
      { name: ".table-scroll", description: { en: "Horizontal overflow container", ko: "가로 스크롤 허용" } },
      { name: "tr.active", description: { en: "Highlighted active row", ko: "활성화된 행 강조" } },
    ],
    tokens: ["--spectra-color-surface", "--spectra-color-surface-hover", "--spectra-color-border"],
    examples: [
      {
        id: "striped-hover",
        title: { en: "Striped & Hoverable Table", ko: "줄무늬 및 호버 테이블" },
        minHeight: 200,
        html: `<table class="table table-striped table-hover">
  <thead>
    <tr>
      <th>Bundle</th>
      <th>Gzipped</th>
      <th>Scope</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>
    <tr class="active">
      <td><code>spectra.css</code></td>
      <td>12.7 kB</td>
      <td>Tokens, Elements, Layout, Components, Utilities</td>
      <td><span class="label label-success">Stable</span></td>
    </tr>
    <tr>
      <td><code>spectra-exp.css</code></td>
      <td>4.5 kB</td>
      <td>12 Experimental CSS-only widgets</td>
      <td><span class="label label-primary">Optional</span></td>
    </tr>
    <tr>
      <td><code>spectra-icons.css</code></td>
      <td>1.8 kB</td>
      <td>39 Pure CSS icons</td>
      <td><span class="label">Standalone</span></td>
    </tr>
  </tbody>
</table>`,
      },
    ],
  },
  {
    slug: "buttons",
    category: "elements",
    bundles: ["base", "icons"],
    title: { en: "Buttons", ko: "버튼" },
    summary: {
      en: "Button variants, semantic colors, sizes, states, and button groups.",
      ko: "버튼 변형, 시맨틱 색상, 크기, 상태 및 버튼 그룹입니다.",
    },
    description: {
      en: "Use `.btn` on `<button>`, `<a>`, or `<input>` elements. Combine with `.btn-primary`, `.btn-link`, `.btn-success`, `.btn-error`, sizes (`.btn-sm`, `.btn-lg`), and `.btn-group`.",
      ko: "`<button>`, `<a>`, `<input>`에 `.btn`을 적용하고 `.btn-primary`, `.btn-link`, `.btn-success`, `.btn-error`, 크기(`.btn-sm`, `.btn-lg`), `.btn-group`을 조합합니다.",
    },
    classes: [
      { name: ".btn", description: { en: "Default outline button", ko: "기본 아웃라인 버튼" } },
      { name: ".btn-primary / .btn-success / .btn-error", description: { en: "Solid semantic action buttons", ko: "시맨틱 색상 강조 버튼" } },
      { name: ".btn-link", description: { en: "Borderless link-style button", ko: "테두리 없는 링크형 버튼" } },
      { name: ".btn-sm / .btn-lg / .btn-block", description: { en: "Size and full-width modifiers", ko: "크기 및 전체 너비 변형" } },
      { name: ".btn-action / .s-circle", description: { en: "Square or circular icon button", ko: "정사각 또는 원형 아이콘 버튼" } },
      { name: ".btn-group / .btn-group-block", description: { en: "Grouped connected buttons", ko: "연결된 버튼 그룹" } },
    ],
    tokens: [
      "--spectra-color-primary",
      "--spectra-color-primary-hover",
      "--spectra-color-primary-active",
      "--spectra-color-focus",
      "--spectra-border-radius",
    ],
    examples: [
      {
        id: "variants",
        title: { en: "Variants & States", ko: "변형 및 상태" },
        minHeight: 110,
        html: `<div style="display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;">
  <button class="btn">Default</button>
  <button class="btn btn-primary">Primary</button>
  <button class="btn btn-success">Success</button>
  <button class="btn btn-error">Error</button>
  <button class="btn btn-link">Link</button>
  <button class="btn btn-primary loading">Loading</button>
  <button class="btn" disabled>Disabled</button>
</div>`,
      },
      {
        id: "sizes-and-groups",
        title: { en: "Sizes & Button Groups", ko: "크기 및 버튼 그룹" },
        minHeight: 130,
        html: `<div style="display:flex;flex-wrap:wrap;gap:.75rem;align-items:center;margin-bottom:.75rem;">
  <button class="btn btn-primary btn-sm">Small</button>
  <button class="btn btn-primary">Default</button>
  <button class="btn btn-primary btn-lg">Large</button>
  <button class="btn btn-action s-circle"><i class="icon icon-plus"></i></button>
</div>
<div class="btn-group">
  <button class="btn active">Day</button>
  <button class="btn">Week</button>
  <button class="btn">Month</button>
</div>`,
      },
    ],
  },
  {
    slug: "forms",
    category: "elements",
    bundles: ["base", "icons"],
    title: { en: "Forms", ko: "폼 컨트롤" },
    summary: {
      en: "Inputs, selects, checkboxes, radios, switches, input groups, and validation.",
      ko: "텍스트 입력, 셀렉트, 체크박스, 라디오, 스위치, 입력 그룹 및 유효성 검증 상태입니다.",
    },
    description: {
      en: "Complete form controls styled with `--spectra-*` tokens for borders, focus rings, control heights, and success/error validation.",
      ko: "테두리, 포커스 링, 컨트롤 높이, 성공/오류 검증 상태가 `--spectra-*` 토큰으로 제어되는 폼 컨트롤입니다.",
    },
    classes: [
      { name: ".form-group / .form-label", description: { en: "Field wrapper and label", ko: "필드 그룹과 레이블" } },
      { name: ".form-input / .form-select", description: { en: "Text input, textarea, and select", ko: "텍스트 입력, 텍스트영역, 셀렉트" } },
      { name: ".form-checkbox / .form-radio / .form-switch", description: { en: "Custom CSS-only selection controls", ko: "순수 CSS 커스텀 선택 컨트롤" } },
      { name: ".input-group / .input-group-addon", description: { en: "Attached prefixes, suffixes, and buttons", ko: "접두/접미 텍스트 및 버튼 결합" } },
      { name: ".has-success / .has-error", description: { en: "Validation state containers", ko: "유효성 검증 상태 컨테이너" } },
    ],
    tokens: [
      "--spectra-color-primary",
      "--spectra-color-border",
      "--spectra-color-focus",
      "--spectra-color-success",
      "--spectra-color-error",
    ],
    examples: [
      {
        id: "inputs-and-selects",
        title: { en: "Inputs, Select & Input Group", ko: "입력 필드, 셀렉트, 입력 그룹" },
        minHeight: 270,
        html: `<form style="max-width:26rem;">
  <div class="form-group">
    <label class="form-label" for="demo-email">Email</label>
    <input class="form-input" type="email" id="demo-email" placeholder="you@spectra.css" />
  </div>
  <div class="form-group">
    <label class="form-label" for="demo-role">Role</label>
    <select class="form-select" id="demo-role">
      <option>Designer</option>
      <option>Frontend Engineer</option>
      <option>Design Systems</option>
    </select>
  </div>
  <div class="form-group">
    <label class="form-label">Workspace URL</label>
    <div class="input-group">
      <span class="input-group-addon">https://</span>
      <input type="text" class="form-input" placeholder="my-team" />
      <button type="button" class="btn btn-primary input-group-btn">Create</button>
    </div>
  </div>
</form>`,
      },
      {
        id: "checks-and-validation",
        title: { en: "Checkboxes, Radios, Switches & Validation", ko: "체크박스, 라디오, 스위치 및 검증 상태" },
        minHeight: 240,
        html: `<div class="columns">
  <div class="column col-6">
    <label class="form-checkbox">
      <input type="checkbox" checked />
      <i class="form-icon"></i> Subscribe to updates
    </label>
    <label class="form-radio">
      <input type="radio" name="plan" checked />
      <i class="form-icon"></i> Pure CSS Bundle
    </label>
    <label class="form-switch">
      <input type="checkbox" checked />
      <i class="form-icon"></i> Enable live tokens
    </label>
  </div>
  <div class="column col-6">
    <div class="form-group has-success">
      <input class="form-input" type="text" value="spectra-theme" />
      <p class="form-input-hint">Token name is valid.</p>
    </div>
    <div class="form-group has-error">
      <input class="form-input" type="text" value="invalid value" />
      <p class="form-input-hint">Please enter a valid CSS color.</p>
    </div>
  </div>
</div>`,
      },
    ],
  },
  {
    slug: "labels",
    category: "elements",
    bundles: ["base"],
    title: { en: "Labels", ko: "레이블" },
    summary: {
      en: "Compact inline status tags in neutral and semantic colors.",
      ko: "중립 및 시맨틱 색상의 인라인 상태 태그입니다.",
    },
    description: {
      en: "Use `.label` for subtle metadata tags and combine with `.label-rounded` or semantic variants.",
      ko: "`.label`로 메타데이터 태그를 표시하고 `.label-rounded` 및 시맨틱 색상 클래스를 조합합니다.",
    },
    classes: [
      { name: ".label", description: { en: "Default neutral label", ko: "기본 중립 레이블" } },
      { name: ".label-rounded", description: { en: "Pill-shaped border radius", ko: "둥근 알약 형태 모서리" } },
      { name: ".label-primary / .label-secondary / .label-success / .label-warning / .label-error", description: { en: "Semantic color variants", ko: "시맨틱 색상 변형" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-color-success", "--spectra-color-warning", "--spectra-color-error"],
    examples: [
      {
        id: "label-variants",
        title: { en: "All Label Variants", ko: "레이블 변형" },
        minHeight: 110,
        html: `<div style="display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin-bottom:.6rem;">
  <span class="label">Default</span>
  <span class="label label-primary">Primary</span>
  <span class="label label-secondary">Secondary</span>
  <span class="label label-success">Success</span>
  <span class="label label-warning">Warning</span>
  <span class="label label-error">Error</span>
</div>
<div style="display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;">
  <span class="label label-rounded label-primary">v0.1.0</span>
  <span class="label label-rounded label-success">Pure CSS</span>
  <span class="label label-rounded">MIT</span>
</div>`,
      },
    ],
  },
  {
    slug: "codes",
    category: "elements",
    bundles: ["base"],
    title: { en: "Codes", ko: "코드 블록" },
    summary: {
      en: "Inline code spans and language-badged preformatted code blocks.",
      ko: "인라인 코드와 언어 라벨이 표시되는 코드 블록입니다.",
    },
    description: {
      en: "Inline `<code>` renders with a subtle surface background, while `<pre class=\"code\" data-lang=\"CSS\"><code>...</code></pre>` displays a top-right language badge.",
      ko: "인라인 `<code>`은 은은한 배경을 가지며, `<pre class=\"code\" data-lang=\"CSS\">`는 우측 상단에 언어 배지를 표시합니다.",
    },
    classes: [
      { name: "code", description: { en: "Inline code snippet", ko: "인라인 코드 스니펫" } },
      { name: ".code[data-lang]", description: { en: "Preformatted block with language label", ko: "언어 라벨이 있는 코드 블록" } },
    ],
    tokens: ["--spectra-color-code", "--spectra-color-code-surface", "--spectra-space-5"],
    examples: [
      {
        id: "code-block",
        title: { en: "Code block with data-lang", ko: "data-lang 코드 블록" },
        minHeight: 160,
        html: `<p>Import <code>spectra.css</code> and override <code>--spectra-color-primary</code>:</p>
<pre class="code" data-lang="CSS"><code>:root {
  --spectra-color-primary: #059669;
  --spectra-border-radius: 0.25rem;
}</code></pre>`,
      },
    ],
  },
  {
    slug: "media",
    category: "elements",
    bundles: ["base"],
    title: { en: "Media", ko: "미디어" },
    summary: {
      en: "Responsive images, figures, object-fit containers, and 16:9/4:3/1:1 video ratios.",
      ko: "반응형 이미지, figure 캡션, object-fit 컨테이너 및 16:9/4:3/1:1 비디오 비율 유틸리티입니다.",
    },
    description: {
      en: "Control responsive media scaling with `.img-responsive`, `.img-fit-cover`, `.img-fit-contain`, and `.video-responsive`.",
      ko: "`.img-responsive`, `.img-fit-cover`, `.img-fit-contain`, `.video-responsive`로 반응형 미디어를 제어합니다.",
    },
    classes: [
      { name: ".img-responsive", description: { en: "Scales image to container width", ko: "컨테이너 너비에 맞춘 반응형 이미지" } },
      { name: ".img-fit-cover / .img-fit-contain", description: { en: "Object-fit cover or contain", ko: "object-fit: cover / contain 적용" } },
      { name: ".figure / .figure-caption", description: { en: "Image figure with aligned caption", ko: "캡션이 포함된 figure 컨테이너" } },
      { name: ".video-responsive / .video-responsive-4-3 / .video-responsive-1-1", description: { en: "Aspect-ratio locked media wrapper", ko: "고정 비율 반응형 비디오 래퍼" } },
    ],
    tokens: ["--spectra-color-text-muted", "--spectra-space-2"],
    examples: [
      {
        id: "figure-and-ratio",
        title: { en: "Figure & Responsive Ratio", ko: "Figure 및 반응형 비율" },
        minHeight: 200,
        html: `<div class="columns">
  <div class="column col-6">
    <figure class="figure">
      <div style="height:120px;border-radius:.2rem;background:linear-gradient(135deg,#5755d9,#818cf8);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:600;">16:9 Preview</div>
      <figcaption class="figure-caption text-center">Spectra Figure Caption</figcaption>
    </figure>
  </div>
  <div class="column col-6">
    <div class="video-responsive" style="background:#f7f8f9;border-radius:.2rem;border:1px solid #dadee4;">
      <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#66758c;font-weight:600;">.video-responsive (16:9)</div>
    </div>
  </div>
</div>`,
      },
    ],
  },
];
