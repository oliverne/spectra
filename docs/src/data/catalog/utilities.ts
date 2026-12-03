import type { CatalogItem } from "./types";

export const utilitiesCatalog: CatalogItem[] = [
  {
    slug: "animations",
    category: "utilities",
    bundles: ["base"],
    title: { en: "Animations", ko: "애니메이션" },
    summary: {
      en: "Built-in `loading` and `slide-down` CSS keyframes.",
      ko: "내장된 `loading` 및 `slide-down` CSS 키프레임 애니메이션입니다.",
    },
    description: {
      en: "Provides `@keyframes loading` (used by `.loading`) and `@keyframes slide-down` (used by dropdowns and modals).",
      ko: "`.loading`에서 사용하는 `@keyframes loading`과 드롭다운/모달의 `@keyframes slide-down`을 정의합니다.",
    },
    classes: [
      { name: "@keyframes loading", description: { en: "360° continuous rotation", ko: "360° 연속 회전 애니메이션" } },
      { name: "@keyframes slide-down", description: { en: "Subtle downward entrance", ko: "부드러운 하향 등장 애니메이션" } },
    ],
    tokens: [],
    examples: [
      {
        id: "anim-demo",
        title: { en: "Keyframe Usage", ko: "키프레임 적용 예시" },
        minHeight: 80,
        html: `<div style="display:flex;gap:1.5rem;align-items:center;">
  <div class="loading loading-lg"></div>
  <span class="text-gray">Uses <code>@keyframes loading</code></span>
</div>`,
      },
    ],
  },
  {
    slug: "colors",
    category: "utilities",
    bundles: ["base"],
    title: { en: "Colors", ko: "색상 유틸리티" },
    summary: {
      en: "Text and background utility classes bound to `--spectra-color-*` tokens.",
      ko: "`--spectra-color-*` 토큰에 연결된 텍스트 및 배경색 유틸리티입니다.",
    },
    description: {
      en: "Apply `.text-{primary,secondary,gray,light,dark,success,warning,error}` and `.bg-{primary,secondary,dark,gray,success,warning,error}`.",
      ko: "`.text-*`와 `.bg-*` 클래스로 텍스트와 배경에 시맨틱 토큰 색상을 즉시 적용합니다.",
    },
    classes: [
      { name: ".text-{primary,secondary,gray,light,dark,success,warning,error}", description: { en: "Token-bound text colors", ko: "토큰 기반 텍스트 색상" } },
      { name: ".bg-{primary,secondary,dark,gray,success,warning,error}", description: { en: "Token-bound background colors", ko: "토큰 기반 배경 색상" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-color-success", "--spectra-color-warning", "--spectra-color-error"],
    examples: [
      {
        id: "colors-demo",
        title: { en: "Text & Background Utilities", ko: "텍스트 및 배경 색상" },
        minHeight: 130,
        html: `<div style="display:flex;flex-wrap:wrap;gap:.5rem;margin-bottom:.75rem;">
  <span class="text-primary">.text-primary</span>
  <span class="text-gray">.text-gray</span>
  <span class="text-success">.text-success</span>
  <span class="text-warning">.text-warning</span>
  <span class="text-error">.text-error</span>
</div>
<div style="display:flex;flex-wrap:wrap;gap:.5rem;">
  <span class="bg-primary text-light p-2">.bg-primary</span>
  <span class="bg-secondary text-primary p-2">.bg-secondary</span>
  <span class="bg-dark text-light p-2">.bg-dark</span>
  <span class="bg-gray p-2">.bg-gray</span>
  <span class="bg-success text-light p-2">.bg-success</span>
</div>`,
      },
    ],
  },
  {
    slug: "cursors",
    category: "utilities",
    bundles: ["base"],
    title: { en: "Cursors", ko: "커서" },
    summary: {
      en: "Pointer and interaction cursor utilities.",
      ko: "포인터 및 상호작용 상태 커서 유틸리티입니다.",
    },
    description: {
      en: "Use `.c-hand`, `.c-move`, `.c-zoom-in`, `.c-zoom-out`, `.c-not-allowed`, and `.c-auto`.",
      ko: "`.c-hand`, `.c-move`, `.c-zoom-in`, `.c-zoom-out`, `.c-not-allowed`, `.c-auto`를 제공합니다.",
    },
    classes: [
      { name: ".c-hand / .c-move / .c-not-allowed", description: { en: "Pointer, move, and disabled cursors", ko: "손가락, 이동, 금지 커서" } },
    ],
    tokens: [],
    examples: [
      {
        id: "cursors-demo",
        title: { en: "Cursor States (Hover)", ko: "커서 상태 (호버)" },
        minHeight: 80,
        html: `<div style="display:flex;gap:.5rem;flex-wrap:wrap;">
  <span class="label c-hand">.c-hand</span>
  <span class="label c-move">.c-move</span>
  <span class="label c-zoom-in">.c-zoom-in</span>
  <span class="label c-not-allowed">.c-not-allowed</span>
</div>`,
      },
    ],
  },
  {
    slug: "display",
    category: "utilities",
    bundles: ["base"],
    title: { en: "Display", ko: "디스플레이" },
    summary: {
      en: "Display mode utilities (`d-block`, `d-flex`, `d-none`) and assistive hiding.",
      ko: "`d-block`, `d-flex`, `d-none` 등 디스플레이 모드 및 숨김 유틸리티입니다.",
    },
    description: {
      en: "Includes `.d-block`, `.d-inline`, `.d-inline-block`, `.d-flex`, `.d-inline-flex`, `.d-none`, `.d-hide`, `.d-visible`, and `.d-invisible`.",
      ko: "`.d-block`, `.d-flex`, `.d-none`, `.d-hide`, `.d-invisible` 등 표시 제어 클래스를 제공합니다.",
    },
    classes: [
      { name: ".d-block / .d-inline-block / .d-flex / .d-none", description: { en: "CSS display overrides", ko: "CSS display 속성 유틸리티" } },
    ],
    tokens: [],
    examples: [
      {
        id: "display-demo",
        title: { en: "Flex & Inline-Block Helpers", ko: "Flex 및 Inline-Block 유틸리티" },
        minHeight: 80,
        html: `<div class="d-flex" style="gap:.5rem;">
  <div class="bg-gray p-2">.d-flex item 1</div>
  <div class="bg-gray p-2">.d-flex item 2</div>
</div>`,
      },
    ],
  },
  {
    slug: "divider",
    category: "utilities",
    bundles: ["base"],
    title: { en: "Divider", ko: "구분선" },
    summary: {
      en: "Horizontal and vertical dividers with optional centered text labels.",
      ko: "텍스트 라벨을 포함할 수 있는 가로 및 세로 구분선입니다.",
    },
    description: {
      en: "Use `.divider` or `.divider-vert`, and optionally pass `data-content=\"OR\"`.",
      ko: "`.divider` 또는 `.divider-vert`를 사용하며 `data-content` 속성으로 중앙 텍스트를 넣을 수 있습니다.",
    },
    classes: [
      { name: ".divider[data-content]", description: { en: "Horizontal rule with optional label", ko: "라벨을 지원하는 가로 구분선" } },
      { name: ".divider-vert[data-content]", description: { en: "Vertical separator inside flex rows", ko: "Flex 행 내부 세로 구분선" } },
    ],
    tokens: ["--spectra-color-border-light", "--spectra-color-text-muted"],
    examples: [
      {
        id: "divider-demo",
        title: { en: "Horizontal & Vertical Dividers", ko: "가로 및 세로 구분선" },
        minHeight: 130,
        html: `<div class="divider text-center" data-content="OR"></div>
<div class="columns" style="height:60px;align-items:center;">
  <div class="column text-center">Sign in</div>
  <div class="divider-vert" data-content="OR"></div>
  <div class="column text-center">Create account</div>
</div>`,
      },
    ],
  },
  {
    slug: "loading",
    category: "utilities",
    bundles: ["base"],
    title: { en: "Loading", ko: "로딩 인디케이터" },
    summary: {
      en: "Pure CSS spinner indicator in default and large sizes.",
      ko: "기본 및 대형 크기의 순수 CSS 로딩 스피너입니다.",
    },
    description: {
      en: "Add `.loading` (and `.loading-lg`) to any container, or combine `.loading` with `.btn`.",
      ko: "`.loading` 및 `.loading-lg`를 단독으로 사용하거나 `.btn.loading`으로 결합합니다.",
    },
    classes: [
      { name: ".loading / .loading-lg", description: { en: "Animated CSS spinner", ko: "CSS 회전 스피너" } },
    ],
    tokens: ["--spectra-color-primary", "--spectra-control-icon-size"],
    examples: [
      {
        id: "loading-demo",
        title: { en: "Default & Large Spinners", ko: "기본 및 대형 스피너" },
        minHeight: 80,
        html: `<div style="display:flex;gap:1.5rem;align-items:center;">
  <div class="loading"></div>
  <div class="loading loading-lg"></div>
  <button class="btn btn-primary loading">Saving</button>
</div>`,
      },
    ],
  },
  {
    slug: "position",
    category: "utilities",
    bundles: ["base"],
    title: { en: "Position & Spacing", ko: "위치 및 여백" },
    summary: {
      en: "Clearfix, floats, positioning, margin (`m-*`), and padding (`p-*`) helpers.",
      ko: "Clearfix, float, position, 마진(`m-*`), 패딩(`p-*`) 유틸리티입니다.",
    },
    description: {
      en: "Includes `.clearfix`, `.float-left`/`.float-right`, `.p-relative`/`.p-absolute`/`.p-fixed`/`.p-sticky`, and `.m-1`..`.m-2` / `.p-1`..`.p-2` spacing helpers.",
      ko: "`.clearfix`, `.float-left`/`.float-right`, `.p-relative`/`.p-sticky`, `.m-*`/`.p-*` 여백 유틸리티를 제공합니다.",
    },
    classes: [
      { name: ".clearfix / .float-left / .float-right", description: { en: "Float and clear helpers", ko: "플로트 및 해제 유틸리티" } },
      { name: ".m-{0,1,2} / .p-{0,1,2} (+ t,r,b,l,x,y)", description: { en: "Margin and padding spacing scale", ko: "방향별 마진/패딩 여백 클래스" } },
    ],
    tokens: ["--spectra-space-1", "--spectra-space-2"],
    examples: [
      {
        id: "position-demo",
        title: { en: "Spacing & Float Helpers", ko: "여백 및 플로트 유틸리티" },
        minHeight: 90,
        html: `<div class="clearfix bg-gray p-2">
  <span class="label float-left">.float-left</span>
  <span class="label label-primary float-right">.float-right</span>
</div>`,
      },
    ],
  },
  {
    slug: "shapes",
    category: "utilities",
    bundles: ["base"],
    title: { en: "Shapes", ko: "모양" },
    summary: {
      en: "Rounded and circular border-radius utilities.",
      ko: "둥근 모서리(`.s-rounded`) 및 원형(`.s-circle`) 유틸리티입니다.",
    },
    description: {
      en: "Use `.s-rounded` for standard `--spectra-border-radius` or `.s-circle` for `50%` circles.",
      ko: "`.s-rounded`로 기본 모서리 반경을, `.s-circle`로 완전한 원형을 적용합니다.",
    },
    classes: [
      { name: ".s-rounded / .s-circle", description: { en: "Rounded corners or 50% circle", ko: "둥근 사각형 또는 50% 원형" } },
    ],
    tokens: ["--spectra-border-radius"],
    examples: [
      {
        id: "shapes-demo",
        title: { en: "Rounded & Circle Shapes", ko: "둥근 모서리 및 원형" },
        minHeight: 90,
        html: `<div style="display:flex;gap:1rem;align-items:center;">
  <div class="bg-primary text-light s-rounded p-2" style="width:4rem;height:3rem;display:flex;align-items:center;justify-content:center;">.s-rounded</div>
  <div class="bg-primary text-light s-circle" style="width:3rem;height:3rem;display:flex;align-items:center;justify-content:center;">50%</div>
</div>`,
      },
    ],
  },
  {
    slug: "text",
    category: "utilities",
    bundles: ["base"],
    title: { en: "Text", ko: "텍스트 유틸리티" },
    summary: {
      en: "Alignment, casing, weight, italic, truncation, and overflow helpers.",
      ko: "텍스트 정렬, 대소문자 변환, 굵기, 말줄임(`.text-ellipsis`) 유틸리티입니다.",
    },
    description: {
      en: "Use `.text-left`, `.text-center`, `.text-right`, `.text-bold`, `.text-uppercase`, `.text-ellipsis`, and `.text-break`.",
      ko: "`.text-left`, `.text-center`, `.text-right`, `.text-bold`, `.text-ellipsis`, `.text-break` 등을 제공합니다.",
    },
    classes: [
      { name: ".text-{left,center,right,justify}", description: { en: "Text alignment helpers", ko: "텍스트 정렬" } },
      { name: ".text-{lowercase,uppercase,capitalize,bold,italic}", description: { en: "Case and font style helpers", ko: "대소문자 및 글꼴 스타일" } },
      { name: ".text-ellipsis / .text-clip / .text-break", description: { en: "Overflow truncation and wrapping", ko: "말줄임 및 줄바꿈 제어" } },
    ],
    tokens: [],
    examples: [
      {
        id: "text-demo",
        title: { en: "Alignment & Ellipsis", ko: "정렬 및 말줄임" },
        minHeight: 110,
        html: `<p class="text-left">Left aligned</p>
<p class="text-center text-bold">Centered bold text</p>
<p class="text-ellipsis bg-gray p-1" style="max-width:14rem;">This long sentence truncates cleanly with an ellipsis.</p>`,
      },
    ],
  },
];
